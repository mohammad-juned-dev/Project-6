import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useClerk, useUser } from "@clerk/react";
import { AppContext } from "../../context/AppContext";
import Loading from "../../components/student/Loading.jsx";
import { assets } from "../../assets/assets";

const Cousedetails = () => {
  const { id } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [activePreview, setActivePreview] = useState(null);

  const [locallyEnrolledCourseIds, setLocallyEnrolledCourseIds] = useState([]);
  const {
    allCourses,
    calculateRating,
    currency,
    fetchUserEnrolledCourses,
  } = useContext(AppContext);
  const { user, isLoaded } = useUser();
  const { openSignIn } = useClerk();

  const fetchCourseData = async () => {
    const findCourse = allCourses.find((course) => course._id === id);
    setCourseData(findCourse);
  };

  useEffect(() => {
    fetchCourseData();
  }, [allCourses, id]);

  useEffect(() => {
    setOpenSections({});
    setActivePreview(null);
  }, [id]);

  useEffect(() => {
    if (!isLoaded || !user) {
      setLocallyEnrolledCourseIds([]);
      return;
    }

    try {
      const savedCourseIds = JSON.parse(
        window.localStorage.getItem(`enrolledCourses:${user.id}`) || "[]",
      );
      setLocallyEnrolledCourseIds(Array.isArray(savedCourseIds) ? savedCourseIds : []);
    } catch {
      setLocallyEnrolledCourseIds([]);
    }
  }, [isLoaded, user]);

  // The sample course data stores some lesson lengths in minutes and others in seconds.
  const getDurationInSeconds = (duration = 0) => {
    const value = Number(duration) || 0;
    return value > 60 ? value : value * 60;
  };

  const formatDuration = (durationInSeconds) => {
    const totalMinutes = Math.round(durationInSeconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours)
      return `${hours} hr${hours > 1 ? "s" : ""}${minutes ? ` ${minutes} min` : ""}`;
    return `${minutes} min`;
  };

  const courseSections = courseData?.courseContent || [];
  const courseDuration = courseSections.reduce(
    (total, section) =>
      total +
      (section.chapterContent || []).reduce(
        (sectionTotal, lecture) =>
          sectionTotal + getDurationInSeconds(lecture.lectureDuration),
        0,
      ),
    0,
  );
  const lessonCount = courseSections.reduce(
    (total, section) => total + (section.chapterContent || []).length,
    0,
  );
  const discountedPrice = courseData
    ? courseData.coursePrice -
      (courseData.coursePrice * courseData.discount) / 100
    : 0;
  const descriptionList =
    courseData?.courseDescription?.match(/<ul\b[^>]*>[\s\S]*?<\/ul>/i)?.[0] ||
    "";
  const alreadyEnrolled = Boolean(
    user && (
      locallyEnrolledCourseIds.includes(courseData?._id) ||
      (courseData?.enrolledStudents || []).some((student) =>
        (typeof student === "string" ? student : student?._id || student?.userId) === user.id
      )
    )
  );

  const handleEnroll = () => {
    if (!user) {
      openSignIn();
      return;
    }
    if (alreadyEnrolled) return;

    const updatedCourseIds = [...new Set([...locallyEnrolledCourseIds, courseData._id])];
    setLocallyEnrolledCourseIds(updatedCourseIds);
    window.localStorage.setItem(
      `enrolledCourses:${user.id}`,
      JSON.stringify(updatedCourseIds),
    );
    fetchUserEnrolledCourses();
  };

  const getVideoEmbedUrl = (url = "") => {
    try {
      const videoUrl = new URL(url);
      let videoId = "";
      if (videoUrl.hostname === "youtu.be" || videoUrl.hostname.endsWith(".youtu.be")) {
        videoId = videoUrl.pathname.slice(1);
      } else if (videoUrl.hostname.includes("youtube.com")) {
        videoId = videoUrl.searchParams.get("v") || videoUrl.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] || "";
      }
      return videoId
        ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
        : url;
    } catch {
      return "";
    }
  };

  const toggleSection = (chapterId) => {
    setOpenSections((current) => ({
      ...current,
      [chapterId]: !current[chapterId],
    }));
  };

  return courseData ? (
    <>
      <div className="flex md:flex-row flex-col-reverse gap-10 relative items-start justify-between md:px-36 px-8 md:pt-30 pt-20 text-left">
        <div className="absolute top-0 left-0 w-full h-[500px] -z-1 bg-gradient-to-b from-cyan-100/70"></div>

        {/* left column */}
        <div className="max-w-xl z-10 text-gray-500">
          <h1 className="text-black text-3xl font-semibold mb-2">
            {courseData.courseTitle}
          </h1>
          <p
            className="text-gray-500 text-sm"
            dangerouslySetInnerHTML={{
              __html: courseData.courseDescription.slice(0, 200),
            }}
          ></p>

          {/* review and rating */}
          <div className="flex gap-7 pt-3 pb-1 text-sm py-2">
            <p className="text-gray-500 text-sm">
              {calculateRating(courseData)}
            </p>
            <div className="flex -ml-5">
              {[...Array(5)].map((_, i) => (
                <img
                  key={i}
                  src={
                    i < Math.floor(calculateRating(courseData))
                      ? assets.star
                      : assets.star_blank
                  }
                  alt="star"
                />
              ))}
            </div>

            <p className=" text-blue-600 text-sm ml-5">
              ({courseData.courseRatings.length}{" "}
              {courseData.courseRatings.length > 1 ? "ratings" : "rating"})
            </p>
            <p className=" text-gray-500 text-sm">
              {courseData.enrolledStudents.length}{" "}
              {courseData.enrolledStudents.length > 1 ? "students" : "student"}
            </p>
          </div>
          <p className="text-sm ">
            Course by <span className="text-blue-600 underline">Harry</span>
          </p>

          {/* Course structure */}
          <section
            className="mt-8 text-gray-700"
            aria-labelledby="course-structure-heading"
          >
            <h2
              id="course-structure-heading"
              className="text-xl font-semibold text-gray-900"
            >
              Course structure
            </h2>
            <p className="mt-1 mb-4 text-sm text-gray-500">
              {courseSections.length}{" "}
              {courseSections.length === 1 ? "section" : "sections"}
              <span className="mx-2">·</span>
              {formatDuration(courseDuration)} total
            </p>

            <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
              {courseSections.map((section, index) => {
                const lessons = section.chapterContent || [];
                const sectionDuration = lessons.reduce(
                  (total, lesson) =>
                    total + getDurationInSeconds(lesson.lectureDuration),
                  0,
                );
                const isOpen = Boolean(openSections[section.chapterId]);
                const sectionId = `course-section-${section.chapterId || index}`;

                return (
                  <div
                    key={section.chapterId || index}
                    className="border-b last:border-b-0 border-gray-200"
                  >
                    <button
                      type="button"
                      className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      onClick={() => toggleSection(section.chapterId || index)}
                      aria-expanded={isOpen}
                      aria-controls={sectionId}
                    >
                      <span className="min-w-0">
                        <span className="block font-medium text-gray-800">
                          {section.chapterTitle}
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                          {lessons.length}{" "}
                          {lessons.length === 1 ? "lecture" : "lectures"} ·{" "}
                          {formatDuration(sectionDuration)}
                        </span>
                      </span>
                      <span
                        className={`text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      >
                        ⌄
                      </span>
                    </button>

                    {isOpen && (
                      <ul id={sectionId} className="px-4 pb-3">
                        {lessons.map((lesson, lessonIndex) => (
                          <li
                            key={lesson.lectureId || lessonIndex}
                            className="flex items-center justify-between gap-4 py-2 text-sm text-gray-600"
                          >
                            {lesson.isPreviewFree && lesson.lectureUrl ? (
                              <button
                                type="button"
                                onClick={() => setActivePreview(lesson)}
                                className={`flex min-w-0 items-center gap-2 text-left hover:text-blue-600 focus:outline-none focus-visible:underline ${activePreview?.lectureId === lesson.lectureId ? "text-blue-600" : ""}`}
                                aria-label={`Play free preview: ${lesson.lectureTitle}`}
                              >
                                <img
                                  src={assets.play_icon}
                                  alt=""
                                  className="h-3.5 w-3.5 shrink-0"
                                />
                                <span className="truncate">{lesson.lectureTitle}</span>
                                <span className="shrink-0 text-[10px] text-blue-600">Preview</span>
                              </button>
                            ) : (
                              <span className="flex min-w-0 items-center gap-2 text-gray-500">
                                <img
                                  src={assets.lesson_icon}
                                  alt=""
                                  className="h-3.5 w-3.5 shrink-0"
                                />
                                <span className="truncate">{lesson.lectureTitle}</span>
                              </span>
                            )}
                            <span className="shrink-0 text-xs text-gray-500">
                              {formatDuration(
                                getDurationInSeconds(lesson.lectureDuration),
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section
            className="mt-8 mb-8"
            aria-labelledby="course-description-heading"
          >
            <h2
              id="course-description-heading"
              className="text-xl font-bold text-gray-900"
            >
              Course description
            </h2>
            <div
              className="mt-3 text-sm leading-6 text-gray-600 
             [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-gray-900 [&_h2]:mb-2
             [&_p]:mb-3
             [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ul]:mt-2"
              dangerouslySetInnerHTML={{
                __html: courseData.courseDescription || "",
              }}
            />
          </section>
        </div>

        {/* right column */}
        <aside className="w-full md:w-[360px] md:shrink-0 z-10">
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-gray-400 shadow-lg">
            {activePreview ? (
              <div className="relative aspect-video w-full bg-black">
                <iframe
                  key={activePreview.lectureId || activePreview.lectureUrl}
                  src={getVideoEmbedUrl(activePreview.lectureUrl)}
                  title={`Free preview: ${activePreview.lectureTitle}`}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="absolute right-2 top-2 rounded bg-black/70 px-2 py-1 text-xs text-white hover:bg-black"
                >
                  Close preview
                </button>
              </div>
            ) : courseData.courseThumbnail ? (
              <img
                src={courseData.courseThumbnail}
                alt={courseData.courseTitle}
                className="w-full aspect-video object-cover"
              />
            ) : null}
            <div className="px-5 pt-3">
              <span className="text-sm text-red-500">
                5 days left at this price
              </span>
            </div>
            <div className="px-5 py-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-900">
                  {currency}
                  {discountedPrice.toFixed(2)}
                </span>
                {courseData.discount > 0 && (
                  <>
                    <span className="text-sm text-gray-500 line-through">
                      {currency}
                      {Number(courseData.coursePrice).toFixed(2)}
                    </span>
                    <span className="text-sm font-medium text-red-600">
                      {courseData.discount}% off
                    </span>
                  </>
                )}
              </div>

              <div className="mt-4 flex items-center  gap-2 whitespace-nowrap text-xs text-gray-600">
                <span className="flex items-center gap-1">
                  <span className="text-amber-500" aria-hidden="true">
                  <img src={assets.star} alt="" />
                  </span>
                  <span>
                    {Number(calculateRating(courseData) || 0).toFixed(1)}
                  </span>
                </span>
                <span className="text-gray-300" aria-hidden="true">
                  |
                </span>
                <span className="flex items-center gap-1">
                  <img
                    src={assets.time_clock_icon}
                    alt=""
                    className="h-4 w-4"
                  />
                  {formatDuration(courseDuration)}
                </span>
                <span className="text-gray-300" aria-hidden="true">
                  |
                </span>
                <span className="flex items-center gap-1">
                  <img src={assets.lesson_icon} alt="" className="h-4 w-4" />
                  {lessonCount} lessons
                </span>
              </div>

              <button
                type="button"
                onClick={handleEnroll}
                disabled={alreadyEnrolled}
                className={`mt-5 w-full rounded-md border border-black px-4 py-2 font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${alreadyEnrolled ? "cursor-default bg-gray-100 text-gray-700" : "bg-blue-600 text-white hover:bg-white hover:text-blue-600"}`}
              >
                {alreadyEnrolled ? "Already enrolled" : "Enroll now"}
              </button>

              <section
                className="mt-6"
                aria-labelledby="whats-in-course-heading"
              >
                <h2
                  id="whats-in-course-heading"
                  className="text-base font-semibold text-gray-900"
                >
                  What&apos;s in the course
                </h2>
                {descriptionList ? (
                  <div
                    className="mt-3 text-sm leading-5 text-gray-600 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5"
                    dangerouslySetInnerHTML={{ __html: descriptionList }}
                  />
                ) : (
                  <p className="mt-3 text-sm text-gray-500">
                    Course details will be available soon.
                  </p>
                )}
              </section>
            </div>
          </div>
        </aside>
      </div>
    </>
  ) : (
    <Loading />
  );
};

export default Cousedetails;
