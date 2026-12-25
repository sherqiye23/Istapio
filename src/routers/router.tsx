import Directory, {Detail,Home} from '../pages/User/Directory'
import Recovery from '../pages/Recovery'
import UserLayout from "../layouts/UserLayout";
import LoginPage from "../pages/Login";
import SignupPage from "../pages/Signup";
import AboutPage from "../pages/User/About";
import NotFound from "../pages/User/NotFound";
import Profile from "../pages/User/Profile";

// admin
import AdminLayout from "../layouts/AdminLayout";
import AdminDashboard from "../pages/Admin/Dashboard";
import {keys,route} from '../pages/Admin/resources'
import {lazy,Suspense} from 'react'
const Manager=lazy(()=>import('../pages/Admin/Manager'))
import VerifyEmailPage from "../pages/Signup/VerifyEmailPage";


const ROUTES = [
    {path:'/forgot-password',element:<Recovery/>},
    {path:'/reset-password',element:<Recovery reset/>},
    // user routes
    {
        path: "/",
        element: <UserLayout />,
        children: [
            {
                path: "/",
                element: <Home />
            },
            {
                path: "/profile",
                element: <Profile />
            },
            {
                path: "/jobs",
                element: <Directory kind="jobs"/>
            },
            {
                path: "/jobs/:id",
                element: <Detail kind="jobs"/>
            },
            {
                path: "/companies",
                element: <Directory kind="companies"/>
            },
            {
                path: "/companies/:id",
                element: <Detail kind="companies"/>
            },
            {
                path: "/categories",
                element: <Directory kind="categories"/>
            },
            {
                path: "/categories/:id",
                element: <Detail kind="categories"/>
            },
            {
                path: "/about",
                element: <AboutPage />
            },
            {
                path: "*",
                element: <NotFound />
            }
        ]
    },
    // admin routes
    {
        path: "/admin",
        element: <AdminLayout />,
        children: [
            {
                index: true, // handles /admin
                element: <AdminDashboard />
            },
            ...keys.map(kind=>({
                path:route(kind),
                element:<Suspense fallback="Loading..."><Manager key={kind} kind={kind}/></Suspense>
            }))
        ]
    },
    // login and signup routes
    {
        path: "/login",
        element: <LoginPage />
    },
    {
        path: "/signup",
        element: <SignupPage />
    },
    {
        path: "/verify-email",
        element: <VerifyEmailPage />
    }
];

export default ROUTES;