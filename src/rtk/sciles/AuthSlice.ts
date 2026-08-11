import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import apiUrls from '../../assets/ts/apiLinks'
import type { RegisterUserRequest, RegisterUserResponse, VerifyEmailRequest, VerifyEmailResponse } from '../../types/auth.types'

export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: fetchBaseQuery({ baseUrl: apiUrls.auth }),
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
    }),
})

export const { useRegisterUserMutation, useVerifyEmailMutation } = authApi