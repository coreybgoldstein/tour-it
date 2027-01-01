import { CourseWait } from "@/components/course/CourseFace";
import { SiteNav } from "@/components/front/SiteNav";
import { Shell } from "@/components/group-trip/ui";

export default function CourseLoading() {
  return <Shell nav={<SiteNav />} wide><CourseWait /></Shell>;
}
