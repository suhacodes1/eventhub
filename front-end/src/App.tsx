import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import StudentDashboard from "./pages/StudentDashboard";
import OrganiserDashboard from "./pages/OrganiserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import { SessionContext } from "./context/SessionContext";
import SearchResults from "./pages/SearchResults";
import EventDetails from "./pages/EventDetails";
import { useState, useEffect } from "react";
import AllEvents from "./pages/AllEvents";
import AllUsers from "./pages/AllUsers";
import MyRsvps from "./pages/MyRsvps";
import PastEvents from "./pages/PastEvents";
import AdminLogs from "./pages/AdminLogs";
import EventRsvps from "./pages/EventRsvps";
import Badges from "./pages/Badges";
import PaymentSuccess from "./pages/PaymentSuccess";
import { NotificationProvider } from "./context/NotificationContext";
import UserInterests from "./components/UserInterests";
import api from "./api";


function App() {
  // set if logged in 
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // set if role is made of user
  const [role, setRole] = useState<string | null>(null);
  // id
  const [accountId, setAccountId] = useState<number | null>(null);

  // define refreshSession once
  const refreshSession = async () => {
    try {
      const res = await api.get("/auth/session");
      // sets based on if the user is current 
      setIsLoggedIn(res.data?.active || false);
      // role is set from backend
      setRole(res.data?.user?.role || null);
      // id is set from backend
      setAccountId(res.data?.user?.id || null);
    } catch {
      setIsLoggedIn(false);
      setRole(null);
    }
  };

  // logout 
  const logout = async () => {
    try {
      await api.post("/auth/logout", {});
    } catch (err) {
      console.error("Logout request failed:", err);
    }
    setIsLoggedIn(false);
    setRole(null);
    setAccountId(null);
  };

  useEffect(() => {
    refreshSession();
  }, []);

  useEffect(() => {
    // check session on when app reloads
    refreshSession();
  }, []);

  // refreshes , checks if logged in and role 
  return (
    <SessionContext.Provider value={{ isLoggedIn, role, accountId, setIsLoggedIn, setRole, setAccountId, refreshSession, logout }}>
      <NotificationProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/student-dashboard" element={<StudentDashboard />} />
            <Route path="/organiser-dashboard" element={<OrganiserDashboard />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/past-events" element={<PastEvents />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/all-events" element={<AllEvents />} />
            <Route path="/all-users" element={<AllUsers />} />
            <Route path="/my-badges" element={<Badges />} />
            <Route path="/eventdetails/:id" element={<EventDetails />} />
            <Route path="/my-rsvps" element={<MyRsvps />} />
            <Route path="/admin-logs" element={<AdminLogs />} />
            <Route path="/events/:id/rsvps" element={<EventRsvps />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/user-interests" element={<UserInterests />} />
          </Routes>
        </Layout>
      </Router>
      </NotificationProvider>
    </SessionContext.Provider>
  );
}

export default App;
