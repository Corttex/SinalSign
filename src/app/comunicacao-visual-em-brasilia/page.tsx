import { permanentRedirect } from "next/navigation";

// Evita conteudo duplicado com a Home (301)
export default function Page() {
  permanentRedirect("/");
}

