const demos: [number, string, string, string][] = [
  [
    10000,
    "The Jerry Cut",
    "@NodeBarber",
    "I’ll get Jerry Banfield’s haircut. My barber says the ICP logo on the back costs extra.",
  ],
  [
    25000,
    "Proof of Breakfast",
    "@HashBrowns",
    "I’ll flip a pancake for every Jerry upload this month. Send syrup. And a second stove.",
  ],
  [
    30000,
    "Jerry Duty",
    "@CanisterKid",
    "I’ll answer every phone call with “Welcome back to the Internet Computer” for a week. Even Mom.",
  ],
  [
    50000,
    "One Man, 50 Tabs",
    "@RamDealer",
    "I’ll play 50 Jerry videos at once and try to explain ICP to my landlord.",
  ],
  [
    100000,
    "The ICP Sea Shanty",
    "@CaptainCycles",
    "I’ll turn Jerry’s longest ICP rant into a shanty and sing it to the local ferry queue.",
  ],
  [
    250000,
    "Banfield on Bread",
    "@ToastMaster",
    "I’ll toast Jerry’s portrait into a loaf, one slice at a time. No AI. Just a very small iron.",
  ],
  [
    500000,
    "The Jerry Mile",
    "@ProofOfSweat",
    "I’ll jog a mile dressed as a canister while my coach reads Jerry’s video titles.",
  ],
  [
    1000000,
    "Internet Compugter",
    "@PawPrincipal",
    "I’ll teach my pug to hit the applause button every time Jerry says “decentralized.”",
  ],
  [
    2500000,
    "The Long Take",
    "@OneTakeJake",
    "I’ll reenact a Jerry livestream at the community theater. Intermission lasts one block.",
  ],
  [
    5000000,
    "ICP on Ice",
    "@ColdWallet",
    "I’ll carve a life-size frozen Jerry and stream it melting until the last cycle.",
  ],
  [
    10000000,
    "Mount Banfield",
    "@PeakJerry",
    "I’ll hike to the summit in a blue shirt and give the clouds a two-hour ICP tutorial.",
  ],
];
let previous = 0;
let distance = 0;
export const promises = demos.map(([target, title, creator, description]) => {
  distance += Math.max(
    265,
    315 * Math.log10((target + 1000) / (previous + 1000)) + 145,
  );
  previous = target;
  return {
    target,
    title,
    creator,
    description,
    distance,
    label: target >= 1e6 ? `$${target / 1e6}M` : `$${target / 1000}K`,
  };
});
export const length = distance;
