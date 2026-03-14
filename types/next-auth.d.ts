import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: string;
      id_group?: string;
      name_group?: string;
      id_user?: string;
      permits?: string[];
      pharmacies?: any[];
    };
    accessToken?: string;
    refreshToken?: string;
    error?: string;
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
    id_group?: string;
    name_group?: string;
    id_user?: string;
    permits?: string[];
    pharmacies?: any[];
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    user?: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: string;
      id_group?: string;
      name_group?: string;
      id_user?: string;
      permits?: string[];
      pharmacies?: any[];
    };
    error?: string;
  }
}
