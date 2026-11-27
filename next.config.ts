import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La sección "Marcas" ahora se llama "Clientes": los links viejos siguen funcionando.
  redirects() {
    return [
      { source: "/marcas", destination: "/clientes", permanent: true },
      { source: "/marcas/:id", destination: "/clientes/:id", permanent: true },
      { source: "/admin/marcas", destination: "/admin/clientes", permanent: true },
      { source: "/admin/marcas/:id", destination: "/admin/clientes/:id", permanent: true },
    ];
  },
};

export default nextConfig;
