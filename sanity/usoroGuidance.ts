import { defineArrayMember, defineField, defineType } from "sanity";

export default defineType({
  name: "usoroGuidance",
  type: "document",
  title: "Component guidance",
  fields: [
    ...["componentId", "sourceVersion", "importPath", "exportName"].map(
      (name) =>
        defineField({
          name,
          type: "string",
          validation: (rule) => rule.required(),
        }),
    ),
    defineField({
      name: "importKind",
      title: "Import style",
      type: "string",
      initialValue: "named",
      options: { list: ["named", "default"] },
    }),
    defineField({
      name: "revision",
      title: "Guidance revision",
      type: "number",
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: "purpose",
      title: "When to use it",
      type: "text",
      validation: (rule) => rule.required().max(4000),
    }),
    ...["examples", "cautions", "links"].map((name) =>
      defineField({
        name,
        type: "array",
        validation: (rule) => rule.max(20),
        of: [
          name === "links"
            ? defineArrayMember({
                type: "url",
                validation: (rule) => rule.uri({ scheme: ["https"] }),
              })
            : defineArrayMember({
                type: "string",
                validation: (rule) => rule.max(4000),
              }),
        ],
      }),
    ),
  ],
  preview: { select: { title: "exportName", subtitle: "importPath" } },
});
