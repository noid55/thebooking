import {BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {ReactQueryDevtools} from '@tanstack/react-query-devtools'
import Container from 'react-bootstrap/Container'
import HomePage from './home/HomePage'
import RoomListPage from './rooms/RoomListPage'
import RoomUpdatePage from './rooms/RoomUpdatePage'
import RoomCreatePage from './rooms/RoomCreatePage'
import RoomDetailsPage from './rooms/RoomDetailsPage'
import BuildingListPage from './buildings/BuildingListPage'
import BuildingCreatePage from './buildings/BuildingCreatePage'
import BuildingUpdatePage from './buildings/BuildingUpdatePage'
import EquipmentListPage from './equipment/EquipmentListPage'
import EquipmentCreatePage from './equipment/EquipmentCreatePage'
import EquipmentUpdatePage from './equipment/EquipmentUpdatePage'
import MyBookingsPage from './bookings/MyBookingsPage'
import BookingCreatePage from './bookings/BookingCreatePage'
import BookingUpdatePage from './bookings/BookingUpdatePage'
import NavMenu from './shared/NavMenu'
import {AuthProvider} from './auth/AuthContext'
import ProtectedRoute from './auth/ProtectedRoute'
import LoginPage from './auth/LoginPage'
import RegisterPage from './auth/RegisterPage'
import './App.css'

const queryClient = new QueryClient() // creates the single instance


export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <Router>
                    <Container>
                        <NavMenu/>
                        <Routes>
                            {/* Public: anyone can see these */}
                            <Route path="/" element={<HomePage/>}/>
                            <Route path="/rooms" element={<RoomListPage/>}/>
                            <Route path="/roomdetails/:roomId" element={<RoomDetailsPage/>}/>
                            <Route path="/buildings" element={<BuildingListPage/>}/>
                            <Route path="/equipment" element={<EquipmentListPage/>}/>
                            <Route path="/login" element={<LoginPage/>}/>
                            <Route path="/register" element={<RegisterPage/>}/>

                            {/* Protected: only for logged-in users, others are sent to /login */}
                            <Route element={<ProtectedRoute/>}>
                                <Route path="/roomcreate" element={<RoomCreatePage/>}/>
                                <Route path="/rooms/:roomId" element={<RoomUpdatePage/>}/>
                                <Route path="/buildingcreate" element={<BuildingCreatePage/>}/>
                                <Route path="/buildingupdate/:buildingId" element={<BuildingUpdatePage/>}/>
                                <Route path="/equipmentcreate" element={<EquipmentCreatePage/>}/>
                                <Route path="/equipmentupdate/:equipmentId" element={<EquipmentUpdatePage/>}/>
                                <Route path="/mybookings" element={<MyBookingsPage/>}/>
                                <Route path="/bookingcreate" element={<BookingCreatePage/>}/>
                                <Route path="/bookingupdate/:bookingId" element={<BookingUpdatePage/>}/>
                            </Route>

                            <Route path="*" element={<Navigate to="/" replace/>}/>
                        </Routes>
                        <footer className="text-center text-muted my-4">
                            <p>Email: Booking.no · Tel: +47 123 456 78</p>
                        </footer>
                    </Container>
                </Router>
            </AuthProvider>
            <ReactQueryDevtools initialIsOpen={false}/>
        </QueryClientProvider>
    )
}
