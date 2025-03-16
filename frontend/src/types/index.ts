export interface Hand {
  id: number;
  stake: string;
  table_type: string;
  hero_position: string;
  effective_stack: number;
  hero_cards: string;
  action_preflop: string;
  flop_texture?: string; 
  flop_texture_ids?: number[]; 
  pot_flop?: number;
  flop_cards?: string;
  action_postflop?: string;
  pot_turn?: number;
  turn_card?: string;
  action_turn?: string;
  pot_river?: number;
  river_card?: string;
  action_river?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}
export interface HandDetail extends Hand {
  comments: Comment[];
  share_links: ShareLink[];
  opponent_cards?: OpponentCard[];
}

export interface OpponentCard {
  id: number;
  hand_id: number;
  position: string;
  cards: string;
}

// Renamed from Comment to HandComment to avoid conflict with DOM Comment
export interface Comment {
  id: number;
  CharacterData: any;
  hand_id: number;
  author_name: string;
  comment: string;
  created_at: string;
}

export interface ShareLink {
  id: number;
  hand_id: number;
  share_token: string;
  created_at: string;
  expires_at?: string;
}

export interface HandCreateForm {
  stake: string;
  table_type: string;
  hero_position: string;
  effective_stack: number;
  hero_cards: string;
  action_preflop: string;
  pot_flop?: number;
  flop_cards?: string;
  action_postflop?: string;
  pot_turn?: number;
  turn_card?: string;
  action_turn?: string;
  pot_river?: number;
  river_card?: string;
  action_river?: string;
  notes?: string;
}

export interface CommentCreateForm {
  author_name: string;
  comment: string;
}

export interface HandFilters {
  stake?: string;
  table_type?: string;
  hero_position?: string;
  flop_texture?: string;
  min_pot_size?: number;
  limit?: number;
}