export interface AuthResponse extends UserType {
    accessToken: string | null,
    refreshToken: string | null,
    accessTokenExpiresAt: string,
}

export interface UserType {
    userId: string,
    email: string | null,
    firstName: string | null,
    lastName: string | null,
    roles: string[] | null
}

export interface RegisterUserRequest {
    firstName: string,
    lastName: string,
    email: string,
    password: string
}

export interface RegisterUserResponse {
    data: {
        accessToken: string;
        refreshToken: string;
        accessTokenExpiresAt: string;
        userId: string;
        email: string;
        firstName: string;
        lastName: string;
        roles: string[];
    };
    errors: null;
    message: string;
    status: number;
    success: boolean;
}

export interface VerifyEmailRequest {
    email: string,
    otpCode: string
}

export interface VerifyEmailResponse {
    message: string
}

export interface ForgotPasswordResponse {
    message: string
}

export interface ForgotPasswordRequest {
    email: string
}

export interface LoginUserRequest {
    emailOrUsername: string,
    password: string
}

export interface LoginUserResponse {
    accessToken: string,
    refreshToken: string,
    accessTokenExpiresAt: string,
    userId: string,
    email: string,
    firstName: string,
    lastName: string,
    roles: string[]
}

export interface LogoutUserRequest {
    refreshToken: string
}

export interface RefreshTokenRequest extends LogoutUserRequest {}

export interface RefreshTokenResponse extends LoginUserResponse {}

export interface ResetPasswordRequest {
    email: string,
    token: string,
    newPassword: string
}