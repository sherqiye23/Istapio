import { API_TIMEOUT_MS } from '../../apiTimeout'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import apiUrls from '../../assets/ts/apiLinks'
import type { ForgotPasswordRequest, ForgotPasswordResponse, LoginUserRequest, LoginUserResponse, LogoutUserRequest, RefreshTokenRequest, RefreshTokenResponse, RegisterUserRequest, RegisterUserResponse, ResetPasswordRequest, VerifyEmailRequest, VerifyEmailResponse } from '../../types/auth.types'

export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: fetchBaseQuery({ timeout: API_TIMEOUT_MS, baseUrl: apiUrls.auth }),
    endpoints: (builder) => ({
        getAuthMe: builder.query({
            query: () => `/me`,
        }),

        registerUser: builder.mutation<RegisterUserResponse, RegisterUserRequest>({
            query: (newUser) => ({
                url: `/register`,
                method: 'POST',
                body: newUser,
            }),
        }),

        verifyEmail: builder.mutation<VerifyEmailResponse, VerifyEmailRequest>({
            query: (verifyEmail) => ({
                url: `/verify-email`,
                method: 'POST',
                body: verifyEmail,
            }),
        }),

        forgotPassword: builder.mutation<ForgotPasswordResponse, ForgotPasswordRequest>({
            query: (forgotPassword) => ({
                url: `/forgot-password`,
                method: 'POST',
                body: forgotPassword,
            }),
        }),

        loginUser: builder.mutation<LoginUserResponse, LoginUserRequest>({
            query: (loginUser) => ({
                url: `/login`,
                method: 'POST',
                body: loginUser,
            }),
        }),

        logoutUser: builder.mutation<void, LogoutUserRequest>({
            query: (logoutUser) => ({
                url: `/logout`,
                method: 'POST',
                body: logoutUser,
            }),
        }),

        refreshToken: builder.mutation<RefreshTokenResponse, RefreshTokenRequest>({
            query: (token) => ({
                url: `/refresh-token`,
                method: 'POST',
                body: token,
            }),
        }),

        resetPassword: builder.mutation<void, ResetPasswordRequest>({
            query: (resetPassword) => ({
                url: `/reset-password`,
                method: 'POST',
                body: resetPassword,
            }),
        }),
    }),
})

export const { useRegisterUserMutation, useVerifyEmailMutation, useForgotPasswordMutation, useLoginUserMutation, useLogoutUserMutation, useRefreshTokenMutation, useResetPasswordMutation } = authApi