import React, { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useClerk, useUser } from "@clerk/react";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";

const Player = () => {
  const { enrolledCourses, isEnrolledCoursesLoaded, getCourseDuration, getDurationInSeconds } =
    useContext(AppContext);
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [activeLecture, setActiveLecture] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const { user } = useUser();
  const { openSignIn } = useClerk();

  useEffect(() => {
    const course = enrolledCourses.find((item) => item._id === courseId) || null;
    const firstSection = course?.courseContent?.[0];

    setCourseData(course);
    setOpenSections(firstSection ? { [firstSection.chapterId || 0]: true } : {});
    setActiveLecture(firstSection?.chapterContent?.[0] || null);
  }, [enrolledCourses, courseId]);

  useEffect(() => {
    if (!user || !courseId) {
      setSelectedRating(0);
      setRatingSubmitted(false);
      return;
    }

    const storedRating = Number(
      window.localStorage.getItem(`courseRating:${user.id}:${courseId}`),
    );
    setSelectedRating(storedRating >= 1 && storedRating <= 5 ? storedRating : 0);
    setRatingSubmitted(storedRating >= 1 && storedRating <= 5);
  }, [user, courseId]);

  const formatDuration = (seconds = 0) => {
    const totalMinutes = Math.round(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours) return `${hours} hr${hours === 1 ? "" : "s"}${minutes ? ` ${minutes} min` : ""}`;
    return `${minutes} min`;
  };

  const getVideoEmbedUrl = (url = "") => {
    try {
      const videoUrl = new URL(url);
      let videoId = "";
      if (videoUrl.hostname === "youtu.be" || videoUrl.hostname.endsWith(".youtu.be")) {
        videoId = videoUrl.pathname.slice(1);
      } else if (videoUrl.hostname.includes("youtube.com")) {
        videoId = videoUrl.searchParams.get("v") ||
          videoUrl.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] ||
          "";
      }
      return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` : url;
    } catch {
      return "";
    }
  };

  const toggleSection = (sectionKey) => {
    setOpenSections((current) => ({
      ...current,
      [sectionKey]: !current[sectionKey],
    }));
  };

  const submitRating = () => {
    if (!user) {
      openSignIn();
      return;
    }
    if (!selectedRating) return;

    window.localStorage.setItem(
      `courseRating:${user.id}:${courseId}`,
      String(selectedRating),
    );
    setRatingSubmitted(true);
  };

  if (!courseData) {
    return (
      <main className="mx-auto w-full max-w-5xl px-6 py-16 text-center">
        {isEnrolledCoursesLoaded ? (
          <>
            <h1 className="text-2xl font-semibold text-gray-900">Course unavailable</h1>
            <p className="mt-2 text-gray-600">This course isn&apos;t in your enrollments.</p>
            <Link to="/my-enrollments" className="mt-5 inline-block text-blue-600 hover:underline">
              Back to my enrollments
            </Link>
          </>
        ) : (
          <p className="text-gray-600">Loading course...</p>
        )}
      </main>
    );
  }

  const courseSections = courseData.courseContent || [];
  const courseTotalDuration = getCourseDuration(courseData);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-8 lg:flex-row lg:items-start lg:px-10 min-h-screen pt-[8rem] pb-[8rem]">
      <section className="w-full lg:w-[420px] lg:shrink-0" aria-labelledby="course-structure-heading">
        <h1 className="text-2xl font-semibold text-gray-900">{courseData.courseTitle}</h1>
        <h2 id="course-structure-heading" className="mt-6 text-xl font-semibold text-gray-900">
          Course structure
        </h2>
        <p className="mb-4 mt-1 text-sm text-gray-500">
          {courseSections.length} {courseSections.length === 1 ? "section" : "sections"}
          <span className="mx-2">·</span>{courseTotalDuration} total
        </p>

        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          {courseSections.map((section, sectionIndex) => {
            const lessons = section.chapterContent || [];
            const sectionKey = section.chapterId || sectionIndex;
            const sectionId = `player-section-${sectionKey}`;
            const sectionDuration = lessons.reduce(
              (total, lesson) => total + getDurationInSeconds(lesson.lectureDuration),
              0,
            );
            const isOpen = Boolean(openSections[sectionKey]);

            return (
              <div key={sectionKey} className="border-b border-gray-200 last:border-b-0">
                <button
                  type="button"
                  onClick={() => toggleSection(sectionKey)}
                  aria-expanded={isOpen}
                  aria-controls={sectionId}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-gray-800">{section.chapterTitle}</span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {lessons.length} {lessons.length === 1 ? "lecture" : "lectures"}
                      <span className="mx-1">·</span>{formatDuration(sectionDuration)}
                    </span>
                  </span>
                  <span className={`text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true">
                    ⌄
                  </span>
                </button>

                {isOpen && (
                  <ul id={sectionId} className="px-3 pb-2">
                    {lessons.map((lesson, lessonIndex) => {
                      const isActive = activeLecture?.lectureId === lesson.lectureId;
                      return (
                        <li key={lesson.lectureId || lessonIndex}>
                          <button
                            type="button"
                            onClick={() => setActiveLecture(lesson)}
                            aria-current={isActive ? "true" : undefined}
                            className={`flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm transition ${isActive ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <img
                                src={assets.play_icon}
                                alt=""
                                className="h-3.5 w-3.5 shrink-0"
                              />
                              <span className="truncate">{lesson.lectureTitle}</span>
                              {lesson.isPreviewFree && (
                                <span className="shrink-0 text-[10px] text-blue-600">Preview</span>
                              )}
                            </span>
                            <span className="shrink-0 text-xs text-gray-500">
                              {formatDuration(getDurationInSeconds(lesson.lectureDuration))}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="font-semibold text-gray-900">Rate this course</h3>
          <p className="mt-1 text-sm text-gray-600">How would you rate your learning experience?</p>
          <div className="mt-3 flex items-center gap-1" role="group" aria-label="Choose a rating from 1 to 5 stars">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => {
                  setSelectedRating(rating);
                  setRatingSubmitted(false);
                }}
                aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
                aria-pressed={selectedRating === rating}
                className="rounded p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <img
                  src={rating <= selectedRating ? assets.star : assets.star_blank}
                  alt=""
                  className="h-7 w-7"
                />
              </button>
            ))}
            {selectedRating > 0 && (
              <span className="ml-2 text-sm text-gray-600">{selectedRating} / 5</span>
            )}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={submitRating}
              disabled={!selectedRating}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {ratingSubmitted ? "Update rating" : "Submit rating"}
            </button>
            {ratingSubmitted && <span className="text-sm text-green-700">Thanks for your rating!</span>}
          </div>
        </div>
      </section>

      <section className="min-w-0 flex-1" aria-label="Course video player">
        {activeLecture ? (
          <>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
              <iframe
                key={activeLecture.lectureId || activeLecture.lectureUrl}
                src={getVideoEmbedUrl(activeLecture.lectureUrl)}
                title={activeLecture.lectureTitle}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-gray-900">{activeLecture.lectureTitle}</h2>
          </>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center rounded-lg bg-gray-100 text-gray-500">
            This course doesn&apos;t have any lectures yet.
          </div>
        )}
      </section>
    </main>
  );
};

export default Player;
