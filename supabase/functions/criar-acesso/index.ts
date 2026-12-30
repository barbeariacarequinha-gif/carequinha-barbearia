// O dono cria o login de um colaborador, ou troca a senha de quem esqueceu.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const resp = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return resp({ erro: "Método inválido" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: quem } = await admin.auth.getUser((req.headers.get("Authorization") ?? "").replace(/^Bearer /, ""));
  if (!quem?.user) return resp({ erro: "Entre de novo no app" }, 401);
  const { data: dono } = await admin.from("equipe").select("id").eq("user_id", quem.user.id).eq("papel", "dono").maybeSingle();
  if (!dono) return resp({ erro: "Só o dono pode criar acesso" }, 403);

  const corpo = await req.json().catch(() => ({}));
  const id = String(corpo.barbeiro_id ?? ""), email = String(corpo.email ?? "").trim().toLowerCase(), senha = String(corpo.senha ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return resp({ erro: "Colaborador inválido" });
  if (senha.length < 8 || senha.length > 72) return resp({ erro: "A senha precisa ter de 8 a 72 letras ou números" });
  const { data: p } = await admin.from("equipe").select("id, papel, user_id").eq("id", id).maybeSingle();
  if (!p || p.papel === "dono") return resp({ erro: "Colaborador inválido" });

  if (p.user_id) {
    const { error } = await admin.auth.admin.updateUserById(p.user_id, { password: senha });
    return error ? resp({ erro: "Não deu para trocar a senha" }) : resp({ ok: true });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return resp({ erro: "Confira o e-mail" });
  const { data: novo, error } = await admin.auth.admin.createUser({ email, password: senha, email_confirm: true });
  if (error || !novo.user) return resp({ erro: /already|registered|exists/i.test(error?.message ?? "") ? "Esse e-mail já tem login" : "Não deu para criar o acesso" });
  const { error: e2 } = await admin.from("equipe").update({ user_id: novo.user.id }).eq("id", id).is("user_id", null);
  if (e2) { await admin.auth.admin.deleteUser(novo.user.id); return resp({ erro: "Não deu para ligar o acesso" }); }
  return resp({ ok: true });
});
