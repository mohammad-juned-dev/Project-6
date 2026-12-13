import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "../src/pages/student/Home.jsx";
import Courselist from "./pages/student/Courselist.jsx";
import Cousedetails from "./pages/student/Cousedetails.jsx";
import Myenrollments from "./pages/student/Myenrollments.jsx";
import Player from "./pages/student/Player.jsx";
import Loading from "./components/student/Loading.jsx";
import Navbar from "./components/student/Navbar.jsx";
import Footer from "./components/student/Footer.jsx";
const App = () => {
  return (
    <div className="text-default min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/course-list" element={<Courselist />} />
          <Route path="/course-list/:input" element={<Courselist />} />
          <Route path="/course/:id" element={<Cousedetails />} />
          <Route path="/my-enrollments" element={<Myenrollments />} />
          <Route path="/player/:courseId" element={<Player />} />
          <Route path="/loading/:path" element={<Loading />} />

        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;
