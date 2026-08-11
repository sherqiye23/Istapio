import { createBrowserRouter, RouterProvider } from 'react-router';
import './App.css'
import ROUTES from './routers/router'
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';

const router = createBrowserRouter(ROUTES);

function App() {
  return (
    <>
    <RouterProvider router={router}/>

    <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={"light"} />
    </>
  )
}

export default App
