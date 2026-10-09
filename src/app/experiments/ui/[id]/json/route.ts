import { siteURL } from "@/lib/utils";
import { allUIComponents } from "contentlayer/generated";
import { notFound } from "next/navigation";
import { type NextRequest } from "next/server";

export const dynamic = "force-static";

export async function GET(
  req: NextRequest,
  data: { params: Promise<{ id: string }> },
) {
  const { id } = await data.params;
  const componentData = allUIComponents.filter(
    (component) => component.componentId === id,
  )[0];

  if (!componentData) notFound();

  return Response.json({
    name: componentData.componentId,
    type: "registry:ui",
    dependencies: componentData.dependencies,
    registryDependencies: componentData.registryDependencies?.map(
      (dep) => `${siteURL}/experiments/ui/${dep}/json`,
    ),
    files: [
      {
        path: `ui/${id}.tsx`,
        content: componentData.componentCode,
        type: "registry:ui",
        target: "",
      },
    ],
  });
}
