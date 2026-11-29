import React, { useContext, useEffect , useState } from "react";
import { AppContext } from "../../context/AppContext";
import SearchBar from "../../components/student/SearchBar.jsx";
import { useParams } from "react-router-dom";
import CourseCard from "../../components/student/CourseCard.jsx";
import { assets } from "../../assets/assets";
import Footer from "../../components/student/Footer";

const Courselist = () => {
  
  const { navigate, allCourses } = useContext(AppContext);
  const { input } = useParams();
  const [fitreredCourse, setFitreredCourse] = useState([])

  useEffect(()=>{
if(allCourses && allCourses.length>0){
  const tempCourses = allCourses.slice()

  input? 
  setFitreredCourse(
    tempCourses.filter(
      item=>item.courseTitle.toLowerCase().includes(input.toLowerCase())
    )
  ) :setFitreredCourse(tempCourses)
}
  },[allCourses,input])
  return (
    <>
      <div className="px-[8vw] py-[3vh]">
        <div className=" flex py-3 justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Course List</h1>
            <p className="text-md">
              <span
                className="cursor-pointer text-blue-600"
                onClick={() => {
                  navigate("/");
                }}
              >
                Home
              </span>{" "}
              / <span className="text-gray-500">Course List</span>
            </p>
          </div>
          <SearchBar data={input} />
        </div>
        {
          input && <div className="flex text-gray-500 gap-2 border-[1px] w-max py-1 rounded-md px-3 border-gray-400">
            <p>{input}</p> 
            <img src={assets.cross_icon} alt="cross" className="cursor-pointer" onClick={()=>navigate('/course-list')}/>
          </div>
        }
        <div className=" grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 my-16 gap-3 px-2 md:p-0">
          {fitreredCourse.map((course, index) => (
            <CourseCard key={index} course={course} />
          ))}
        </div>
      </div>
      <Footer/>
    </>
  );
};

export default Courselist;
