export interface CurrentUser {
  id: string;
  email: string;
  userName: string;
  avatarUrl: string | null;
  blockedUsers: {
    id: string;
  }[];
  isGoogleLinked: boolean;
  hasPassword: boolean;
}