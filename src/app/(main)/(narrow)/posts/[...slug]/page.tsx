import { Mdx } from "@/components/mdx";
import { BreadcrumbGroup } from "@/components/ui/breadcrumb";
import { allPosts } from "contentlayer/generated";
import { type Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return allPosts
    .filter((post) => post.published)
    .map((post) => ({
      slug: post._raw.flattenedPath.replace("posts/", "").split("/"),
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = allPosts.find(
    (post) => post._raw.flattenedPath.replace("posts/", "") === slug.join("/"),
  );
  if (!post || !post.published) return { title: "404 - Max Wiseman" };
  return {
    title: `${post?.title} - Max Wiseman`,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<React.ReactElement> {
  // Find the post for the current page.
  const { slug } = await params;
  const post = allPosts.find(
    (post) => post._raw.flattenedPath.replace("posts/", "") === slug.join("/"),
  );

  // 404 if the post does not exist.
  if (!post || !post.published) notFound();

  return (
    <div>
      <BreadcrumbGroup
        items={[
          {
            title: "Home",
            href: "/",
          },
          {
            title: "Posts",
            href: "/posts",
          },
          {
            title: post.title,
          },
        ]}
      />
      <h1 className="mt-4 scroll-m-20 text-4xl font-bold tracking-tight">
        {post.title}
      </h1>
      <h3 className="mb-10 mt-2 scroll-m-20 text-lg tracking-tight text-muted-foreground">
        {new Date(post.date).toLocaleDateString(undefined, {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </h3>
      <Mdx code={post.body.code} />
    </div>
  );
}
