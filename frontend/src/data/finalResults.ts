export interface SquadMemberScore {
  name: string;
  score: number;
}

export interface FinalTeamResult {
  rank: number;
  teamId: string;
  teamName: string;
  teamAverage: number;
  totalScore: number;
  bestMember: string;
  bestScore: number;
  fileId: string;
  members: SquadMemberScore[];
  highlight: string;
}

export function getDriveThumbUrl(fileId: string, width: 1000 | 1600 = 1000): string {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${width}`;
}

export function getDriveFallbackUrl(fileId: string): string {
  return `https://lh3.googleusercontent.com/d/${fileId}`;
}

export function getDriveViewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${fileId}/view?usp=drivesdk`;
}

export const FINAL_RESULTS: FinalTeamResult[] = [
  {
    rank: 1,
    teamId: 'CTQ-8B441A',
    teamName: 'Intellix',
    teamAverage: 93.0,
    totalScore: 279,
    bestMember: 'Mahathi J',
    bestScore: 96,
    fileId: '14uwlpSEeXR_i7WqoPJWBZixNNpzM7tbR',
    members: [
      { name: 'Mahathi J', score: 96 },
      { name: 'Sathiyarajan K', score: 94 },
      { name: 'Ayisha Ashbin M', score: 89 },
    ],
    highlight:
      '3D holographic <> TECHXMAS 2026 <> circuit tree erupting from a developer laptop with Android bugdroids and Gemini star cookies.',
  },
  {
    rank: 2,
    teamId: 'CTQ-3E80D8',
    teamName: 'Alpha Minds',
    teamAverage: 91.67,
    totalScore: 275,
    bestMember: 'Deepana R',
    bestScore: 94,
    fileId: '1zpI1r-YTlUGkjAoi5rNE20e_weD7ZAyb',
    members: [
      { name: 'Deepana R', score: 94 },
      { name: 'Saidharshini V', score: 91 },
      { name: 'Keerthana S', score: 90 },
    ],
    highlight:
      'Handcrafted 3-story stop-motion miniature diorama workshop with TechXmas 2026 marquee bulbs, < > brass star, and Santa SHIP IT console.',
  },
  {
    rank: 3,
    teamId: 'CTQ-170F3E',
    teamName: 'SheNex',
    teamAverage: 90.67,
    totalScore: 272,
    bestMember: 'ATCHAYA B',
    bestScore: 92,
    fileId: '1ImodLIQn2f3zSJPn3WXtW65H8dgFoKY0',
    members: [
      { name: 'ATCHAYA B', score: 92 },
      { name: 'NISHA C', score: 90 },
      { name: 'Archana R', score: 90 },
    ],
    highlight:
      '3-act panoramic North Pole command center depicting Help Santa Save Christmas with Google Developers debugging delivery routes.',
  },
  {
    rank: 4,
    teamId: 'CTQ-B814CC',
    teamName: 'Quantum Minds',
    teamAverage: 87.33,
    totalScore: 262,
    bestMember: 'SELVAKUMAR S',
    bestScore: 90,
    fileId: '1401nPMJilbQFR5O2dr0Mi9wH3BT_LIgC',
    members: [
      { name: 'SELVAKUMAR S', score: 90 },
      { name: 'VIGNESH L', score: 87 },
      { name: 'Gowtham RG', score: 85 },
    ],
    highlight:
      'Ultra-high-res Quantum Christmas crystalline sphere universe with Santa, AI companions, and crisp TechXmas 2026 typography.',
  },
  {
    rank: 5,
    teamId: 'CTQ-191FD9',
    teamName: 'Master',
    teamAverage: 86.33,
    totalScore: 259,
    bestMember: 'Mukesh Kumar M',
    bestScore: 88,
    fileId: '1SzouH7VB8vT-drvQImyn3bcFm7-W4pNz',
    members: [
      { name: 'Mukesh Kumar M', score: 88 },
      { name: 'Maha Devan S', score: 86 },
      { name: 'Thirumalai Vasan M', score: 85 },
    ],
    highlight:
      'Glass-dome futuristic workshop with a glowing Gemini star peak, Android bugdroid elves, and <TechXmas 2026/> holographic screens.',
  },
  {
    rank: 6,
    teamId: 'CTQ-F9F3E8',
    teamName: 'CyberCore',
    teamAverage: 85.0,
    totalScore: 255,
    bestMember: 'SAI SARAN R',
    bestScore: 86,
    fileId: '18WUm7TUgpVidQl8KO9U-AYFK-72WAQQi',
    members: [
      { name: 'SAI SARAN R', score: 86 },
      { name: 'Sabaribalaji R', score: 85 },
      { name: 'VIKASH R', score: 84 },
    ],
    highlight:
      'Live code on a developer laptop transforming into a real Google-colored circuit Christmas tree.',
  },
  {
    rank: 7,
    teamId: 'CTQ-1A31A2',
    teamName: 'Quiz busterz',
    teamAverage: 84.33,
    totalScore: 253,
    bestMember: 'ANUSHREE P',
    bestScore: 85,
    fileId: '1g_1sxeFmPJgtEcB6s-HudG43pYkuOQOR',
    members: [
      { name: 'ANUSHREE P', score: 85 },
      { name: 'Nithiyarasi G', score: 84 },
      { name: 'Madhumitha R', score: 84 },
    ],
    highlight:
      'Glass-domed Santa workshop under the northern lights featuring a binary-ornament tree and 3D globe delivery tracker.',
  },
  {
    rank: 8,
    teamId: 'CTQ-AD59BF',
    teamName: 'The Intellects',
    teamAverage: 83.33,
    totalScore: 250,
    bestMember: 'Kesavan D',
    bestScore: 84,
    fileId: '1fNO2KsmmBJ-LW9yDGwUe1QfAuenCORaa',
    members: [
      { name: 'Kesavan D', score: 84 },
      { name: 'Sundar R', score: 83 },
      { name: 'Sri Sudhan S', score: 83 },
    ],
    highlight:
      'Recursive picture-in-picture concept where an armored sleigh leaves a binary trail while a developer codes the exact scene.',
  },
  {
    rank: 9,
    teamId: 'CTQ-AF1956',
    teamName: 'Tricode',
    teamAverage: 79.0,
    totalScore: 237,
    bestMember: 'LEGHA P',
    bestScore: 80,
    fileId: '1CIvUyYnvQUwOS0t9W-DR4BUsL7td48Rm',
    members: [
      { name: 'LEGHA P', score: 80 },
      { name: 'Charu bala', score: 79 },
      { name: 'DEVADHARSHINI S', score: 78 },
    ],
    highlight:
      'Atmospheric Christmas in 2150 robotic cityscape gathered around a towering glowing Christmas tree.',
  },
  {
    rank: 10,
    teamId: 'CTQ-E2B612',
    teamName: 'Winter hacks',
    teamAverage: 78.67,
    totalScore: 236,
    bestMember: 'Vishnupriya G',
    bestScore: 82,
    fileId: '1Be_4gW-wy9hVspouZgUH8cYPkooIqZvV',
    members: [
      { name: 'Vishnupriya G', score: 82 },
      { name: 'Amala Dinusha M', score: 80 },
      { name: 'Vishali D', score: 74 },
    ],
    highlight:
      'The Tree That Connects The World: circuit-and-code Christmas tree crowned with a 4-pointed golden star.',
  },
  {
    rank: 11,
    teamId: 'CTQ-8AB63C',
    teamName: 'Teamdooms',
    teamAverage: 78.33,
    totalScore: 235,
    bestMember: 'SABARISH V',
    bestScore: 79,
    fileId: '1c7PWrTIVtpMSBsp1HpntVnYMHMiolzvT',
    members: [
      { name: 'SABARISH V', score: 79 },
      { name: 'VARUN G', score: 78 },
      { name: 'NITHEESH BOOPATHI RENUKA', score: 78 },
    ],
    highlight:
      '3D Indian CSE developer snowy tech wonderland with circuit-board tree, AI robots, and TECHXMAS 2026 banner.',
  },
  {
    rank: 12,
    teamId: 'CTQ-9EFF4C',
    teamName: 'OFFGRID',
    teamAverage: 77.0,
    totalScore: 231,
    bestMember: 'Parithiram G N',
    bestScore: 83,
    fileId: '1CZJkUrAVDJxmJ0wiK4HjtpypoLBZ41JW',
    members: [
      { name: 'Parithiram G N', score: 83 },
      { name: 'MEKHA UNNI', score: 74 },
      { name: 'Navas A', score: 74 },
    ],
    highlight:
      'The Last Christmas Star – 2050: a child and humanoid robot plant a hybrid Google-colored tree in a futuristic city.',
  },
  {
    rank: 13,
    teamId: 'CTQ-058910',
    teamName: 'ASPIRE CREW',
    teamAverage: 75.0,
    totalScore: 225,
    bestMember: 'ADHITHIYA R',
    bestScore: 76,
    fileId: '1e2gVPDT8j7ShizV59117fhzcAChLZnpF',
    members: [
      { name: 'ADHITHIYA R', score: 76 },
      { name: 'ABIVARSHINI L', score: 75 },
      { name: 'BAVYASRI K', score: 74 },
    ],
    highlight:
      'Cosmic floating-island crystal Christmas tree with liquid starlight river and galaxy-angel topper.',
  },
  {
    rank: 14,
    teamId: 'CTQ-A5C089',
    teamName: 'COOKIES & CRUMBS',
    teamAverage: 73.33,
    totalScore: 220,
    bestMember: 'SANKARESHWARI M',
    bestScore: 77,
    fileId: '1yFFJVh3A_zrLj-HIkiYq1UecFpJWYBx6',
    members: [
      { name: 'SANKARESHWARI M', score: 77 },
      { name: 'TAMILSELVI', score: 75 },
      { name: 'VIDHYA SRI S', score: 68 },
    ],
    highlight:
      'Christmas 2099 fiber-optic neural-network floating tree and AI companion scene.',
  },
  {
    rank: 15,
    teamId: 'CTQ-F995AE',
    teamName: 'Tech Titans',
    teamAverage: 72.0,
    totalScore: 216,
    bestMember: 'ARUN PRAKASH K',
    bestScore: 73,
    fileId: '1nHEQGmlZlR9Tv2ybMtYgmwSAGRZF6BeV',
    members: [
      { name: 'ARUN PRAKASH K', score: 73 },
      { name: 'Vikram N', score: 72 },
      { name: 'Mohamed Binnathik M', score: 71 },
    ],
    highlight:
      'High-resolution snowy holiday village encased inside a transparent glass snow globe.',
  },
  {
    rank: 16,
    teamId: 'CTQ-4DB802',
    teamName: 'NexGen Ninjas',
    teamAverage: 70.33,
    totalScore: 211,
    bestMember: 'Vinoth P',
    bestScore: 75,
    fileId: '16bvv7iFthEdIFcujm4dZ-VKaOwmEML2Q',
    members: [
      { name: 'Vinoth P', score: 75 },
      { name: 'S.SUURIYA', score: 68 },
      { name: 'INIYAN S S', score: 68 },
    ],
    highlight:
      'Enchanted fairytale winter kingdom inside a crystal glass snow globe.',
  },
  {
    rank: 17,
    teamId: 'CTQ-CA1943',
    teamName: 'Sparks 313',
    teamAverage: 68.33,
    totalScore: 205,
    bestMember: 'Dharshini Venkateshwaran',
    bestScore: 71,
    fileId: '10T7R5m0uzLJSRFYpn5muLUnNnnbQbZny',
    members: [
      { name: 'Dharshini Venkateshwaran', score: 71 },
      { name: 'Darshana K G', score: 67 },
      { name: 'Vaishnavi S', score: 67 },
    ],
    highlight:
      'Joyful international festival square celebration with synchronized drone formations.',
  },
  {
    rank: 18,
    teamId: 'CTQ-F9FE79',
    teamName: 'ROCKET',
    teamAverage: 39.33,
    totalScore: 118,
    bestMember: 'K PRADEEPKUMAR',
    bestScore: 62,
    fileId: '15G_rOBEAukub_mqti3GNkCbw2Fg5t-qF',
    members: [
      { name: 'K PRADEEPKUMAR', score: 62 },
      { name: 'Mohanapriyan B', score: 56 },
      { name: 'Not Submitted', score: 0 },
    ],
    highlight:
      'Festive Christmas celebration scene (2/3 squad members submitted).',
  },
  {
    rank: 19,
    teamId: 'CTQ-499BD4',
    teamName: 'Team nexus',
    teamAverage: 19.33,
    totalScore: 58,
    bestMember: 'Veeravizhal s',
    bestScore: 58,
    fileId: '14ts7wodZrmc2dedK3nVkmqfyjXz09xtY',
    members: [
      { name: 'Veeravizhal s', score: 58 },
      { name: 'Not Submitted', score: 0 },
      { name: 'Not Submitted', score: 0 },
    ],
    highlight:
      'Traditional Christmas celebration scene (1/3 squad member submitted).',
  },
];
