import { createContext , useCallback, useEffect, useState} from "react";
import { VITE_CURRENCY } from "../../data";
import { dummyCourses } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/react";

export const AppContext = createContext();

 export const AppContextProvider = (props) => {
const currency = VITE_CURRENCY
const [allCourses, setAllCourses] = useState([])
const [isEducator, setIsEducator] = useState(true)
const [enrolledCourses, setEnrolledCourses] = useState([])
const [isEnrolledCoursesLoaded, setIsEnrolledCoursesLoaded] = useState(false)
const navigate = useNavigate()
const { user, isLoaded } = useUser()


//fetch all courses
const fetchCourses = async()=>{
  setAllCourses(dummyCourses)
}

//calculate the rating of each course
const calculateRating =(course)=>{
  if(course.courseRatings.length ===0){
    return 0
  }
  let totalRating =0
  course.courseRatings.forEach(rating => {
    totalRating =rating.rating +totalRating
  });

  return totalRating/course.courseRatings.length
}
 // Load courses enrolled by this signed-in user.
  const fetchUserEnrolledCourses = useCallback(() => {
    if (!isLoaded || !user) {
      if (isLoaded) {
        setEnrolledCourses([])
        setIsEnrolledCoursesLoaded(true)
      }
      return
    }

    let savedCourseIds = []
    try {
      const storedIds = JSON.parse(
        window.localStorage.getItem(`enrolledCourses:${user.id}`) || "[]",
      )
      savedCourseIds = Array.isArray(storedIds) ? storedIds : []
    } catch {
      savedCourseIds = []
    }

    const courses = allCourses.length ? allCourses : dummyCourses
    const userCourses = courses.filter((course) =>
      savedCourseIds.includes(course._id) ||
      (course.enrolledStudents || []).some((student) =>
        (typeof student === "string" ? student : student?._id || student?.userId) === user.id
      )
    )
    setEnrolledCourses(userCourses)
    setIsEnrolledCoursesLoaded(true)
  }, [allCourses, isLoaded, user])

  // Durations in the sample data use minutes for small values and seconds for larger ones.
  const getDurationInSeconds = (duration = 0) => {
    const value = Number(duration) || 0;
    return value > 60 ? value : value * 60;
  };

  const getCourseDuration = (course) => {
    const sections = course?.courseContent || [];
    const totalSeconds = sections.reduce(
      (courseTotal, section) =>
        courseTotal + (section.chapterContent || []).reduce(
          (sectionTotal, lecture) =>
            sectionTotal + getDurationInSeconds(lecture.lectureDuration),
          0,
        ),
      0,
    );
    const totalMinutes = Math.round(totalSeconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours)
      return `${hours} hr${hours > 1 ? "s" : ""}${minutes ? ` ${minutes} min` : ""}`;
    return `${minutes} min`;
  };

useEffect(()=>{
fetchCourses()
},[])

useEffect(() => {
  fetchUserEnrolledCourses()
}, [fetchUserEnrolledCourses])



  const value = {
    currency,allCourses,navigate,calculateRating,setIsEducator,isEducator, enrolledCourses, isEnrolledCoursesLoaded, fetchUserEnrolledCourses, getCourseDuration, getDurationInSeconds
  };

 
  return (
    <AppContext.Provider value={value}>
        {props.children}
    </AppContext.Provider>
  );
};
