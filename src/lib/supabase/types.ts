export type Post = {
  id: string;
  created_at: string;
  date: string;
  title: string | null;
  content: string;
  category: string;
  author_id: string;
  media?: Media[];
  reactions?: Reaction[];
  reaction_count?: number;
};

export type Media = {
  id: string;
  post_id: string;
  type: "image" | "video";
  url: string;
  thumbnail_url: string | null;
  order: number;
  taken_at: string | null;
  gps_lat: number | null;
  gps_lng: number | null;
  created_at: string;
};

export type Reaction = {
  id: string;
  post_id: string;
  emoji: string;
  created_at: string;
  visitor_id: string;
};

export type Profile = {
  id: string;
  name: string;
  breed: string;
  birth_date: string;
  gender: string;
  weight_log: { date: string; weight: number }[];
  profile_image_url: string | null;
};

export type Database = {
  public: {
    Tables: {
      posts: {
        Row: Post;
        Insert: Omit<Post, "id" | "created_at" | "media" | "reactions" | "reaction_count">;
        Update: Partial<Omit<Post, "id" | "created_at" | "media" | "reactions" | "reaction_count">>;
      };
      media: {
        Row: Media;
        Insert: Omit<Media, "id" | "created_at">;
        Update: Partial<Omit<Media, "id" | "created_at">>;
      };
      reactions: {
        Row: Reaction;
        Insert: Omit<Reaction, "id" | "created_at">;
        Update: Partial<Omit<Reaction, "id" | "created_at">>;
      };
      profile: {
        Row: Profile;
        Insert: Omit<Profile, "id">;
        Update: Partial<Omit<Profile, "id">>;
      };
    };
  };
};
