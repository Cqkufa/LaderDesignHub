import { HLink } from '@/components/ui';
import { sx } from '@/components/sx';
import { createClient } from '@/lib/supabase/server';
import { pill } from '@/components/marca-util';

export default async function AdminMarcas() {
  const supabase = await createClient();
  const { data: marcas } = await supabase.from('marcas').select('id, nombre, sector, estado, colores, logo_url, marca_links(count)').order('orden').order('nombre');

  return (
    <>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px;')}>
        <div>
          <h1 style={sx('margin: 0; font-size: 40px; font-weight: 600; letter-spacing: -.03em;')}>Clientes</h1>
          <p style={sx('margin: 10px 0 0; font-size: 14.5px; color: #6E6873;')}>Cargá clientes, sus carpetas de Drive, manuales, referencias y piezas.</p>
        </div>
        <HLink href="/admin/clientes/nueva" s="display: inline-flex; padding: 12px 22px; border-radius: 100px; background: #5B10E8; color: #FFF6F2; font-size: 13.5px; font-weight: 500;" h="background: #E51E9B; color: #FFF6F2;">+ Nuevo cliente</HLink>
      </div>
      <div style={sx('display: flex; flex-direction: column; gap: 8px; margin-top: 30px;')}>
        {(marcas ?? []).map((m) => (
          <HLink key={m.id} href={`/admin/clientes/${m.id}`} s="display: flex; align-items: center; gap: 16px; padding: 14px 18px; border: 1px solid rgba(34,31,38,.09); border-radius: 16px; background: #FFFFFF; color: #221F26;" h="border-color: rgba(91,16,232,.45); color: #221F26;">
            <span style={sx(`flex: 0 0 42px; height: 42px; border-radius: 12px; border: 1px solid rgba(34,31,38,.08); background: ${m.logo_url ? `#FFFFFF center / contain no-repeat url("${m.logo_url}")` : `linear-gradient(135deg, ${m.colores[0]}, ${m.colores[1] ?? m.colores[0]})`};`)} />
            <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px;')}>
              <span style={sx('font-size: 15px; font-weight: 500;')}>{m.nombre}</span>
              <span style={sx('font-size: 12px; color: #A8A2AE;')}>{m.sector} · {(m.marca_links as unknown as { count: number }[])[0]?.count ?? 0} links</span>
            </span>
            <span style={sx(pill(m.estado))}>{m.estado}</span>
            <span style={sx('font-size: 12.5px; font-weight: 500; color: #5B10E8;')}>Editar →</span>
          </HLink>
        ))}
        {!marcas?.length && <p style={sx('font-size: 14px; color: #A8A2AE;')}>Todavía no hay clientes. Creá el primero.</p>}
      </div>
    </>
  );
}
