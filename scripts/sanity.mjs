// No Studio dependency in the package or in a docs-only install.
export const query = `*[
  _type == "usoroGuidance" && componentId == $id &&
  sourceVersion == $sourceVersion && importPath == $importPath &&
  exportName == $exportName && coalesce(importKind, "named") == $importKind &&
  !(_id in path("drafts.**")) &&
  !(_id in path("versions.**"))
][0...2]{
  "_source": _id, "id": componentId, sourceVersion, importPath, exportName,
  "importKind": coalesce(importKind, "named"),
  revision, purpose, "examples": coalesce(examples, []),
  "cautions": coalesce(cautions, []), "links": coalesce(links, [])
}`;

export function sanityProvider({ projectId, dataset, token, request = fetch }) {
  if (
    typeof projectId !== "string" ||
    !/^[a-z0-9-]+$/.test(projectId) ||
    typeof dataset !== "string" ||
    !/^[a-z0-9][a-z0-9_-]*$/.test(dataset)
  )
    throw new Error("Supply SANITY_PROJECT_ID and SANITY_DATASET.");
  const endpoint =
    "https://" + projectId + ".api.sanity.io/v2025-02-19/data/query/" + dataset;
  return {
    async readPublished({
      id,
      sourceVersion,
      importPath,
      exportName,
      importKind = "named",
    }) {
      const url = new URL(endpoint);
      url.searchParams.set("perspective", "published");
      url.searchParams.set("query", query);
      for (const [name, value] of Object.entries({
        id,
        sourceVersion,
        importPath,
        exportName,
        importKind,
      }))
        url.searchParams.set("$" + name, JSON.stringify(value));
      const response = await request(url, {
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: token ? { Authorization: "Bearer " + token } : {},
      });
      if (!response.ok) throw new Error("Sanity query failed.");
      const { result } = await response.json();
      if (!Array.isArray(result) || result.length > 1)
        throw new Error("Expected at most one guidance record per release.");
      if (!result.length) return { status: "missing" };
      const { _source, ...item } = result[0];
      if (
        typeof _source !== "string" ||
        !_source ||
        /^(drafts|versions)\./.test(_source)
      )
        throw new Error("Expected a published document.");
      return { ...item, status: "published" };
    },
  };
}

export function configuredSanity(env = process.env) {
  return sanityProvider({
    projectId: env.SANITY_PROJECT_ID,
    dataset: env.SANITY_DATASET,
    token: env.SANITY_READ_TOKEN,
  });
}
