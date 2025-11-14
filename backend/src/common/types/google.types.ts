export interface GoogleProfile {
  id: string;
  name: {
    givenName: string;
    familyName: string;
  };
  emails: Array<{ value: string }>;
  photos: Array<{ value: string }>;
}

export interface GoogleUser {
  email: string;
  name: string;
  avatar: string;
  googleId: string;
}

