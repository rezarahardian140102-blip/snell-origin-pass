const { expect } = require('chai');
const { ethers, network } = require('hardhat');
const FEE = ethers.parseEther('0.00008');
const EXTRA = ethers.parseEther('0.0004');
describe('SnellOriginPass', function () {
  let pass, registry, owner, alice, bob, carol, snapshot;
  before(async function () {
    [owner, alice, bob, carol] = await ethers.getSigners();
    registry = await (await ethers.getContractFactory('MockAgentIdRegistry')).deploy();
    pass = await (await ethers.getContractFactory('SnellOriginPass')).deploy('https://example.test/', registry.target);
    snapshot = await network.provider.send('evm_snapshot');
  });
  beforeEach(async function () {
    await network.provider.send('evm_revert', [snapshot]);
    snapshot = await network.provider.send('evm_snapshot');
  });
  const id = async user => registry.mint(user.address ?? user);
  const free = async user => { await id(user); await pass.connect(user).claimFree(); };
  const phaseB = async () => pass.setPhase(1);
  const day = async () => BigInt((await ethers.provider.getBlock('latest')).timestamp) / 86400n;
  const nextDay = async (skip = 1n) => {
    await network.provider.send('evm_setNextBlockTimestamp', [Number((await day() + skip) * 86400n)]);
  };

  it('initializes constants, owner, registry, name, symbol and interfaces', async function () {
    expect(await pass.name()).eq('Snell Origin Pass'); expect(await pass.symbol()).eq('SOPASS');
    expect(await pass.owner()).eq(owner.address); expect(await pass.agentIdRegistry()).eq(registry.target);
    for (const [name, value] of Object.entries({ MAX_SUPPLY:10000, PHASE_A_CAP:2500, MAX_PER_WALLET:5, CLAIM_FEE:FEE, EXTRA_PRICE:EXTRA })) expect(await pass[name]()).eq(value);
    for (const iface of ['0x01ffc9a7','0x80ac58cd','0x5b5e139f','0x2a55205a']) expect(await pass.supportsInterface(iface)).eq(true);
    expect(await pass.supportsInterface('0xffffffff')).eq(false);
    expect(await pass.totalMinted()).eq(0); expect(await pass.phase()).eq(0);
  });
  it('rejects zero and non-contract registry addresses', async function () {
    const factory = await ethers.getContractFactory('SnellOriginPass');
    for (const addr of [ethers.ZeroAddress, alice.address]) await expect(factory.deploy('',addr)).revertedWithCustomError(pass,'InvalidRegistry');
  });
  it('gates free claims by current registry balance and records first mint', async function () {
    expect(await pass.hasAgentId(alice.address)).eq(false);
    await expect(pass.connect(alice).claimFree()).revertedWithCustomError(pass,'NoAgentId');
    await free(alice); expect(await pass.hasAgentId(alice.address)).eq(true);
    expect(await pass.ownerOf(1)).eq(alice.address); expect(await pass.firstMinted(alice.address)).eq(true);
    expect(await pass.phaseAMinted()).eq(1); expect(await pass.totalMinted()).eq(1);
    await expect(pass.connect(alice).claimFree()).revertedWithCustomError(pass,'AlreadyMinted');
    await expect(pass.connect(bob).claimFree({value:1})).reverted;
  });
  it('phase B permits first claim without Agent ID at exact price only', async function () {
    await expect(pass.connect(alice).claim({value:FEE})).revertedWithCustomError(pass,'WrongPhase');
    await phaseB();
    await expect(pass.connect(alice).claimFree()).revertedWithCustomError(pass,'WrongPhase');
    for (const value of [0n,FEE-1n,FEE+1n]) await expect(pass.connect(alice).claim({value})).revertedWithCustomError(pass,'IncorrectPayment');
    await pass.connect(alice).claim({value:FEE});
    await expect(pass.connect(alice).claim({value:FEE})).revertedWithCustomError(pass,'AlreadyMinted');
    await expect(pass.connect(alice).checkIn()).revertedWithCustomError(pass,'NoAgentId');
    await id(alice); await pass.connect(alice).checkIn();
  });
  it('does not grant a second first claim in phase B to phase A claimants', async function () {
    await free(alice); await phaseB();
    await expect(pass.connect(alice).claim({value:FEE})).revertedWithCustomError(pass,'AlreadyMinted');
    await registry.revoke(1);
    await pass.connect(alice).mintExtra(1,{value:EXTRA});
    expect(await pass.mintedBy(alice.address)).eq(2);
  });
  it('round-trip transfers cannot reset the daily check-in limit', async function () {
    await free(alice); await id(bob); await pass.connect(alice).checkIn();
    await pass.connect(alice).transferFrom(alice.address,bob.address,1);
    await pass.connect(bob).checkIn();
    await pass.connect(bob).transferFrom(bob.address,alice.address,1);
    await expect(pass.connect(alice).checkIn()).revertedWithCustomError(pass,'AlreadyCheckedIn');
    expect(await pass.totalCheckIns(alice.address)).eq(1);
  });
  it('phase transition is owner-only and irreversible', async function () {
    await expect(pass.connect(alice).setPhase(1)).revertedWithCustomError(pass,'OwnableUnauthorizedAccount');
    await expect(pass.setPhase(0)).revertedWithCustomError(pass,'WrongPhase');
    await expect(pass.setPhase(1)).emit(pass,'PhaseChanged').withArgs(1);
    for(const p of [0,1]) await expect(pass.setPhase(p)).revertedWithCustomError(pass,'WrongPhase');
  });
  it('quotes free, unavailable, public and extra prices', async function () {
    await expect(pass.quote(alice.address)).revertedWithCustomError(pass,'NoAgentId');
    await id(alice); expect(await pass.quote(alice.address)).eq(0);
    await pass.connect(alice).claimFree(); expect(await pass.quote(alice.address)).eq(EXTRA);
    await phaseB(); expect(await pass.quote(bob.address)).eq(FEE); expect(await pass.quote(alice.address)).eq(EXTRA);
  });
  it('extra mint requires first claim, positive quantity, exact payment and lifetime cap', async function () {
    await expect(pass.connect(alice).mintExtra(1,{value:EXTRA})).revertedWithCustomError(pass,'FirstMintRequired');
    await free(alice);
    for(const qty of [0,6,ethers.MaxUint256]) await expect(pass.connect(alice).mintExtra(qty)).revertedWithCustomError(pass,'InvalidQuantity');
    for(const value of [0n,EXTRA-1n,EXTRA+1n]) await expect(pass.connect(alice).mintExtra(1,{value})).revertedWithCustomError(pass,'IncorrectPayment');
    await pass.connect(alice).mintExtra(4,{value:EXTRA*4n});
    expect(await pass.mintedBy(alice.address)).eq(5); expect(await pass.totalMinted()).eq(5);
    await pass.connect(alice).transferFrom(alice.address,bob.address,1);
    await expect(pass.connect(alice).mintExtra(1,{value:EXTRA})).revertedWithCustomError(pass,'WalletCap');
    await expect(pass.connect(bob).mintExtra(1,{value:EXTRA})).revertedWithCustomError(pass,'FirstMintRequired');
    await expect(pass.connect(alice).claimFree()).revertedWithCustomError(pass,'AlreadyMinted');
  });
  it('rechecks Agent ID after revocation and Pass ownership after transfer', async function () {
    await free(alice); await pass.connect(alice).checkIn(); await registry.revoke(1);
    await nextDay(); await expect(pass.connect(alice).checkIn()).revertedWithCustomError(pass,'NoAgentId');
    await id(alice); await pass.connect(alice).checkIn();
    await pass.connect(alice).transferFrom(alice.address,bob.address,1);
    await expect(pass.connect(alice).checkIn()).revertedWithCustomError(pass,'NoPass');
    await expect(pass.connect(bob).checkIn()).revertedWithCustomError(pass,'NoAgentId');
    await id(bob); await pass.connect(bob).checkIn(); expect(await pass.totalCheckIns(bob.address)).eq(1);
    await expect(pass.connect(carol).checkIn()).revertedWithCustomError(pass,'NoPass');
  });
  it('enforces UTC days, tracks consecutive streak, resets gaps and emits cumulative total', async function () {
    await free(alice); const d = await day();
    await expect(pass.connect(alice).checkIn()).emit(pass,'CheckedIn').withArgs(alice.address,d,1);
    await expect(pass.connect(alice).checkIn()).revertedWithCustomError(pass,'AlreadyCheckedIn');
    await nextDay(); await pass.connect(alice).checkIn(); expect(await pass.checkInStreak(alice.address)).eq(2);
    await nextDay(2n); await expect(pass.connect(alice).checkIn()).emit(pass,'CheckedIn').withArgs(alice.address,d+3n,3);
    expect(await pass.checkInStreak(alice.address)).eq(1); expect(await pass.totalCheckIns(alice.address)).eq(3);
    expect(await pass.lastCheckInDay(alice.address)).eq(d+3n);
    await nextDay(); await pass.connect(alice).checkIn(); expect(await pass.checkInStreak(alice.address)).eq(2);
    await expect(pass.connect(alice).checkIn({value:1})).reverted;
  });
  it('accepts a first check-in on UTC day zero', async function () {
    expect(await day()).eq(0);
    await free(alice); await pass.connect(alice).checkIn();
    expect(await pass.lastCheckInDay(alice.address)).eq(0);
    expect(await pass.totalCheckIns(alice.address)).eq(1);
    await expect(pass.connect(alice).checkIn()).revertedWithCustomError(pass,'AlreadyCheckedIn');
  });
  it('pauses all utility/mint paths while allowing transfers and owner recovery', async function () {
    await free(alice);
    for(const fn of ['pause','unpause']) await expect(pass.connect(alice)[fn]()).revertedWithCustomError(pass,'OwnableUnauthorizedAccount');
    await pass.pause();
    for(const action of [()=>pass.connect(bob).claimFree(),()=>pass.connect(bob).claim({value:FEE}),()=>pass.connect(alice).mintExtra(1,{value:EXTRA}),()=>pass.connect(alice).checkIn()]) await expect(action()).revertedWithCustomError(pass,'EnforcedPause');
    await pass.connect(alice).transferFrom(alice.address,bob.address,1);
    await pass.unpause(); await id(bob); await pass.connect(bob).checkIn();
  });
  it('locks metadata after a single owner update and returns sequential JSON URIs', async function () {
    await free(alice); expect(await pass.tokenURI(1)).eq('https://example.test/1.json');
    await expect(pass.tokenURI(2)).revertedWithCustomError(pass,'ERC721NonexistentToken');
    await expect(pass.connect(alice).setBaseURI('bad')).revertedWithCustomError(pass,'OwnableUnauthorizedAccount');
    await expect(pass.setBaseURI('ipfs://final/')).emit(pass,'BaseURIRevealed').withArgs('ipfs://final/');
    expect(await pass.revealed()).eq(true); expect(await pass.tokenURI(1)).eq('ipfs://final/1.json');
    await expect(pass.setBaseURI('bad')).revertedWithCustomError(pass,'MetadataLocked');
  });
  it('pays 5% royalties to fixed treasury and withdraws only to that treasury', async function () {
    const treasury = await pass.TREASURY(); const [receiver, amount] = await pass.royaltyInfo(1,10000);
    expect(receiver).eq(treasury); expect(amount).eq(500);
    await phaseB(); await pass.connect(alice).claim({value:FEE}); await pass.connect(alice).mintExtra(2,{value:EXTRA*2n});
    await expect(pass.connect(alice).withdraw()).revertedWithCustomError(pass,'OwnableUnauthorizedAccount');
    const before = await ethers.provider.getBalance(treasury); const total = FEE+EXTRA*2n;
    await pass.pause(); await expect(pass.withdraw()).emit(pass,'Withdrawn').withArgs(treasury,total);
    expect(await ethers.provider.getBalance(treasury)).eq(before+total); expect(await ethers.provider.getBalance(pass.target)).eq(0);
    await pass.withdraw();
  });
  it('rolls back a failed treasury payout', async function () {
    await phaseB(); await pass.connect(alice).claim({value:FEE});
    await network.provider.send('hardhat_setCode',[await pass.TREASURY(),'0x60006000fd']);
    await expect(pass.withdraw()).revertedWithCustomError(pass,'WithdrawalFailed');
    expect(await ethers.provider.getBalance(pass.target)).eq(FEE);
  });
  it('guards mint callbacks against reentry and rolls back rejected safe mints', async function () {
    const probe = await (await ethers.getContractFactory('ReceiverProbe')).deploy(pass.target); await id(probe.target);
    await expect(probe.claimFree(true)).revertedWith('rejected'); expect(await pass.totalMinted()).eq(0);
    expect(await pass.firstMinted(probe.target)).eq(false); expect(await pass.phaseAMinted()).eq(0);
    await probe.claimFree(false); expect(await probe.reentrySucceeded()).eq(false); expect(await pass.totalMinted()).eq(1);
  });
  it('owner has no mint exemption and mock IDs are non-transferable', async function () {
    await expect(pass.claimFree()).revertedWithCustomError(pass,'NoAgentId'); await free(owner);
    await expect(pass.claimFree()).revertedWithCustomError(pass,'AlreadyMinted');
    await expect(registry.transferFrom(owner.address,alice.address,1)).revertedWithCustomError(registry,'NonTransferable');
    expect(pass.interface.fragments.filter(f=>f.type==='function').map(f=>f.name)).not.include.members(['mint','ownerMint','permit','delegatecall']);
  });
  it('mints all 2,500 phase A claims, enforces quota, then permits phase B', async function () {
    const batch = await (await ethers.getContractFactory('BatchMinter')).deploy();
    for(let i=0;i<125;i++) await batch.fill(pass.target,registry.target,20,true,0,{gasLimit:16000000});
    expect(await pass.phaseAMinted()).eq(2500); expect(await pass.totalMinted()).eq(2500);
    await id(alice); await expect(pass.connect(alice).claimFree()).revertedWithCustomError(pass,'PhaseAFull');
    await expect(pass.quote(alice.address)).revertedWithCustomError(pass,'PhaseAFull');
    await phaseB(); await pass.connect(alice).claim({value:FEE}); expect(await pass.totalMinted()).eq(2501);
  });
  it('mints exactly 10,000 tokens, rejects overflow batches atomically and blocks all sold-out paths', async function () {
    await phaseB(); const batch = await (await ethers.getContractFactory('BatchMinter')).deploy();
    const price = FEE+EXTRA*4n;
    for(let i=0;i<99;i++) await batch.fill(pass.target,registry.target,20,false,4,{value:price*20n,gasLimit:16000000});
    await batch.fill(pass.target,registry.target,19,false,4,{value:price*19n,gasLimit:16000000});
    expect(await pass.totalMinted()).eq(9995);
    await pass.connect(alice).claim({value:FEE}); await pass.connect(bob).claim({value:FEE});
    await expect(pass.connect(alice).mintExtra(4,{value:EXTRA*4n})).revertedWithCustomError(pass,'SoldOut');
    expect(await pass.mintedBy(alice.address)).eq(1); expect(await pass.totalMinted()).eq(9997);
    await pass.connect(alice).mintExtra(3,{value:EXTRA*3n}); expect(await pass.totalMinted()).eq(10000);
    expect(await pass.ownerOf(10000)).eq(alice.address);
    await expect(pass.connect(carol).claim({value:FEE})).revertedWithCustomError(pass,'SoldOut');
    await expect(pass.connect(bob).mintExtra(1,{value:EXTRA})).revertedWithCustomError(pass,'SoldOut');
    await expect(pass.quote(carol.address)).revertedWithCustomError(pass,'SoldOut');
    await expect(pass.quote(alice.address)).revertedWithCustomError(pass,'SoldOut');
  });
});
