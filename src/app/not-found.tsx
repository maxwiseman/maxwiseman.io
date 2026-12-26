import type { Metadata } from "next";
import StoryLayout, { metadata as shared } from "./(story)/layout";
import { Missing } from "./(story)/missing";

export const metadata: Metadata = {
  ...shared,
  title: "Page not found — Max Wiseman",
  description: "There’s nothing at this address on Max Wiseman’s site.",
  robots: { index: false },
};

// Unmatched addresses don’t belong to a route group, so bring the layout along.
export default function NotFound() {
  return (
    <StoryLayout>
      <Missing />
    </StoryLayout>
  );
}
