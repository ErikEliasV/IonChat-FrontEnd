import type { components, paths } from "./api";

export type Schemas = components["schemas"];

export type UserProfile = Schemas["UserProfileResponse"];
export type Server = Schemas["ServerResponse"];
export type ServerMember = Schemas["ServerMemberResponse"];
export type Channel = Schemas["ChannelResponse"];
export type Category = Schemas["CategoryResponse"];
export type Role = Schemas["RoleResponse"];
export type Message = Schemas["MessageResponse"];
export type Friendship = Schemas["FriendshipResponse"];
export type Invite = Schemas["InviteResponse"];
export type VoiceToken = Schemas["VoiceTokenResponse"];
export type AuthResponse = Schemas["AuthResponse"];

export type LoginRequest = Schemas["LoginRequest"];
export type RegisterRequest = Schemas["RegisterRequest"];
export type RefreshTokenRequest = Schemas["RefreshTokenRequest"];
export type UpdateProfileRequest = Schemas["UpdateProfileRequest"];
export type UpdateStatusRequest = Schemas["UpdateStatusRequest"];
export type CreateServerRequest = Schemas["CreateServerRequest"];
export type UpdateServerRequest = Schemas["UpdateServerRequest"];
export type CreateChannelRequest = Schemas["CreateChannelRequest"];
export type CreateCategoryRequest = Schemas["CreateCategoryRequest"];
export type CreateRoleRequest = Schemas["CreateRoleRequest"];
export type SendMessageRequest = Schemas["SendMessageRequest"];
export type EditMessageRequest = Schemas["EditMessageRequest"];
export type CreateInviteRequest = Schemas["CreateInviteRequest"];
export type BanRequest = Schemas["BanRequest"];

export type UserStatus = NonNullable<UserProfile["status"]>;
export type ChannelType = NonNullable<Channel["type"]>;
export type FriendshipStatus = NonNullable<Friendship["status"]>;

export type { paths, components };
