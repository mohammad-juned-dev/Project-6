import React, { useContext } from 'react'
import { AppContext } from '../../context/AppContext'
import { Link } from 'react-router-dom';
import {Line} from "rc-progress"

const Myenrollments = () => {
  const { enrolledCourses, getCourseDuration, navigate } = useContext(AppContext);
  const progressArray = [
    {lectureCompleted :5 , totalLectures :5},
        {lectureCompleted :2 , totalLectures :8},
            {lectureCompleted :2 , totalLectures :5},
                {lectureCompleted :2 , totalLectures :6},
                    {lectureCompleted :0 , totalLectures :5},
                        {lectureCompleted :0 , totalLectures :3},
                            {lectureCompleted :0 , totalLectures :9},
                                {lectureCompleted :2 , totalLectures :5},
                                    {lectureCompleted :1 , totalLectures :5},
                                        {lectureCompleted :2 , totalLectures :5},
                                            {lectureCompleted :2 , totalLectures :5}
  ];

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">My Enrollments</h1>
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-700">
            <tr>
              <th className="px-4 py-3 font-semibold">Course</th>
              <th className="px-4 py-3 font-semibold">Duration</th>
              <th className="px-4 py-3 font-semibold">Completed</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {enrolledCourses.map((course, index) => {
              const progress = progressArray[index] || {
                lectureCompleted: 0,
                totalLectures: course.courseContent?.reduce(
                  (total, section) => total + (section.chapterContent || []).length,
                  0,
                ) || 0,
              };
              const isCourseCompleted = progress.totalLectures > 0 &&
                progress.lectureCompleted >= progress.totalLectures;

              return (
                
              <tr key={course._id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link to={`/course/${course._id}`}>
                    <img
                      src={course.courseThumbnail}
                      alt=""
                      className="h-12 w-20 rounded object-cover"
                    />
                    </Link>
                    
                    <span className="font-medium text-gray-900">{course.courseTitle}
                      <Line strokeWidth={2} percent={progressArray[index] ? (progressArray[index].lectureCompleted*100)/ (progressArray[index].totalLectures) :0} className=' mt-1 bg-gray-300 rounded-full h-2'/>
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{getCourseDuration(course)}</td>
                <td className="px-4 py-3 text-gray-600">
                  {progress.lectureCompleted} / {progress.totalLectures} lectures
                </td>
                <td className="px-4 py-3 text-gray-600"
                onClick={
                  ()=>{
                    navigate(`/player/` + course._id)
                  }
                }
                >
                  {isCourseCompleted ? "Completed" : "In progress"}
                </td>
              </tr>
              );
            })}
            {enrolledCourses.length === 0 && (
              <tr>
                <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                  You haven&apos;t enrolled in any courses yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

export default Myenrollments
