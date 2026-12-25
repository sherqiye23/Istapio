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
import AdminJobsPage from "../pages/Admin/Jobs";
import AdminCompaniesPage from "../pages/Admin/Companies";
import AdminUsersPage from "../pages/Admin/Users";
import AdminSettingsPage from "../pages/Admin/Settings";
import AdminCategoriesPage from "../pages/Admin/Categories";
import AdminVacationTypesPage from "../pages/Admin/Vacation Types";
import AdminSkillsPage from "../pages/Admin/Skills";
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
            {
                path: "categories", // /admin/categories
                element: <AdminCategoriesPage />
            },
            {
                path: "companies", // /admin/companies
                element: <AdminCompaniesPage />
            },
            {
                path: "jobs", // /admin/jobs
                element: <AdminJobsPage />
            },
            {
                path: "vacation-types", // /admin/vacation-types
                element: <AdminVacationTypesPage />
            },
            {
                path: "skills", // /admin/skills
                element: <AdminSkillsPage />
            },
            {
                path: "users", // /admin/users
                element: <AdminUsersPage />
            },
            {
                path: "settings", // /admin/settings
                element: <AdminSettingsPage />
            }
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