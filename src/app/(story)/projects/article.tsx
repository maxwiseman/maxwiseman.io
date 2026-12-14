"use client";
import { useMDXComponent } from "next-contentlayer2/hooks";
import { PageLink } from "../page-wipe";
import { Shot, Screens, Screenshots } from "./shot";
import type { ComponentProps } from "react";

function ArticleLink(props: ComponentProps<"a">) {
  if (props.className === "subheading-anchor") return null;
  if (props.href?.startsWith("/projects/"))
    return <PageLink href={props.href}>{props.children}</PageLink>;
  return <a {...props} />;
}
const components = { a: ArticleLink, Shot, Screens };

export function Article({ code }: { code: string }) {
  const Post = useMDXComponent(code);
  // The hook memoizes the component compiled from the project's MDX.
  // eslint-disable-next-line react-hooks/static-components
  const article = <Post components={components} />;
  return <Screenshots>{article}</Screenshots>;
}
