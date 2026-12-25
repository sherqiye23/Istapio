import {isAdmin,useSession} from '../session'
import {Navigate} from 'react-router'
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/Admin/AdminSidebar";
import AdminHeader from "../components/Admin/AdminHeader";

export default function AdminLayout() {
    const user = useSession()
    if (!isAdmin(user)) return <Navigate replace to={user?'/profile':'/login'}/>
    return (
        <div className="flex min-h-screen bg-gray-50">

            <AdminSidebar />

            <div className="flex flex-1 flex-col">

                <AdminHeader />

                <main className="flex-1 p-6 overflow-y-auto">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}