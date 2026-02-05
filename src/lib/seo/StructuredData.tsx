import Script from "next/script";
import { generateOrganizationSchema } from "./schema";

export function StructuredData() {
  const schema = generateOrganizationSchema();

  return (
    <Script
      id='structured-data'
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
