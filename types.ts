export interface Team {
  id: string;
  name: string;
  shortName?: string;
  logo: string;
  banner?: string;
  color?: string;
  captain: string;
  viceCaptain?: string;
  coach?: string;
  info: string;
  foundedYear?: string;
  status?: 'Active' | 'Archived' | 'Pending' | 'Approved' | 'Rejected';
  maxPlayers?: number;
  squad: string[];
}

export interface Tournament {
  id: string;
  name: string;
  banner?: string;
  description: string;
  type: string;
  season: string;
  venue: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  numberOfTeams: number;
  playersPerTeam: number;
  matchDuration: number;
  format: 'Knockout' | 'League' | 'Group Stage' | 'League + Knockout' | string;
  rules: string;
  registrationFee: number;
  prizeDetails: string;
  contactInfo: string;
  status: 'Upcoming' | 'Registration Open' | 'Ongoing' | 'Completed' | 'Cancelled' | string;
  visibility: 'Published' | 'Hidden' | 'Draft' | string;
  participatingTeamIds: string[];
}

export interface Player {
  id: string;
  name: string;
  jerseyNumber: number;
  position: 'Goalkeeper (GK)' | 'Defender (DF)' | 'Midfielder (MF)' | 'Forward (FW)' | string;
  photo?: string;
  teamId: string;
  dob?: string;
  height?: string;
  weight?: string;
  preferredFoot?: 'Left' | 'Right' | 'Both' | string;
  nationality?: string;
  phoneNumber?: string;
  email?: string;
  status?: 'Active' | 'Archived' | 'Pending' | 'Approved' | 'Rejected';
  // Stats (if updated manually or aggregated)
  matchesPlayed?: number;
  goals?: number;
  assists?: number;
  cleanSheets?: number;
  yellowCards?: number;
  redCards?: number;
}

export interface Fixture {
  id: string;
  tournamentId: string;
  stage?: string;
  matchNumber?: string | number;
  homeTeamId: string;
  awayTeamId: string;
  date: string;
  time?: string;
  venue?: string;
  matchDuration?: number;
  referee?: string;
  status: 'Upcoming' | 'Live' | 'Finished' | 'Postponed' | 'Cancelled' | string;
  homeScore?: number;
  awayScore?: number;
  penaltyResult?: string;
  winnerId?: string;
  published?: boolean;
  round?: string;
  nextMatchId?: string; // For brackets
  // Match Control fields
  clockTime?: number; // In seconds
  clockRunning?: boolean;
  clockUpdatedAt?: number; // Timestamp when clock was last started/updated
  period?: 'First Half' | 'Half Time' | 'Second Half' | 'Full Time' | 'Extra Time' | 'Penalties' | '';
  events?: MatchEvent[];
  isPenaltyShootout?: boolean;
  homePenaltyScore?: number;
  awayPenaltyScore?: number;
}

export type MediaType = 'Image' | 'Video';
export type MediaVisibility = 'Public' | 'Hidden';

export interface Album {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface GalleryMedia {
  id: string;
  url: string;
  type: MediaType;
  title: string;
  description?: string;
  tournamentId?: string;
  albumId?: string;
  visibility: MediaVisibility;
  createdAt: string;
}

export interface WebsiteSettings {
  // General
  websiteName: string;
  shortName: string;
  tagline: string;
  organizationDescription: string;
  copyrightText: string;
  footerText: string;
  favicon: string;
  websiteLogo: string;
  websiteLoaderLogo: string;

  // Homepage
  heroTitle: string;
  heroSubtitle: string;
  heroBackgroundImage: string;
  heroButtons: { label: string; url: string }[];

  // About
  aboutTitle: string;
  aboutDescription: string;
  mission: string;
  vision: string;
  values: string;

  // Social Media
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  whatsappNumber: string;
  email: string;

  // Contact
  phoneNumber: string;
  officeAddress: string;
  googleMapsEmbedCode: string;

  // Live
  livePageEnabled: boolean;
  facebookLiveEmbedCode: string;

  // Theme
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  themeMode: 'light' | 'dark';

  // SEO
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoOpenGraphImage: string;

  // Announcement
  announcementEnabled: boolean;
  announcementText: string;
  announcementColor: string;

  // Maintenance
  maintenanceMode: boolean;
  maintenanceMessage: string;
}


export interface Registration {
  id: string;
  userId: string;
  participantName: string;
  teamName: string;
  tournamentId: string;
  tournamentName: string;
  registrationFee: number;
  paymentMethod: 'Cash';
  paymentStatus: 'Unpaid' | 'Paid';
  registrationStatus: 'Pending' | 'Approved' | 'Rejected';
  dateRegistered: string;
  notes?: string;
}

export type MatchEventType = 'Goal' | 'Yellow Card' | 'Red Card' | 'Substitution';

export interface MatchEvent {
  id: string;
  type: MatchEventType;
  minute: number;
  teamId: string;
  playerId: string;
  playerOutId?: string; // For substitution
}
