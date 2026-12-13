// Rotas diretas de cada tela do Stitch (pastas em ../referencia/stitch/web e ../referencia/stitch/app).
// Usado pelo mapa de telas (telas.html) e pela apresentação (vistoria.html).
// [pasta do Stitch, nome da tela, rota]
const grupos = [
  ['Web: site e acesso', [
    ['vistoria_p_gina_inicial', 'Página inicial', 'index.html'],
    ['vistoria_entrar', 'Entrar', 'entrar.html'],
    ['vistoria_entrar', 'Entrar, contato não encontrado', 'entrar.html#erro'],
    ['vistoria_prancha_visual', 'Prancha visual (design system)', 'prancha.html'],
  ]],
  ['Web: painel da equipe (admin.html)', [
    ['painel_interno_vistoria', 'Painel', 'admin.html#painel'],
    ['vistorias_vistoria', 'Vistorias', 'admin.html#vistorias'],
    ['vistorias_estado_vazio', 'Vistorias, estado vazio', 'admin.html#vistorias/vazio'],
    ['laudo_vst_021_vistoria', 'Laudo VST-021', 'admin.html#laudo/VST-021'],
    ['laudo_variantes_de_estado_do_cabe_alho', 'Laudo, variantes do cabeçalho', 'admin.html#laudo/variantes'],
    ['pedidos_do_site_vistoria', 'Pedidos do site', 'admin.html#pedidos'],
    ['pedidos_do_site_estado_vazio', 'Pedidos do site, estado vazio', 'admin.html#pedidos/vazio'],
    ['clientes_vistoria', 'Clientes', 'admin.html#clientes'],
    ['propostas_vistoria', 'Propostas', 'admin.html#propostas'],
    ['equipe_e_contratos_vistoria', 'Equipe e contratos', 'admin.html#equipe'],
    ['financeiro_vistoria', 'Financeiro', 'admin.html#financeiro'],
  ]],
  ['Web: diálogos do painel', [
    ['di_logo_agendar_vst_022_toast', 'Agendar VST-022 (com toast)', 'admin.html#dialogo/agendar'],
    ['di_logo_contrato_de_presta_o_de_servi_o', 'Contrato de prestação de serviço', 'admin.html#dialogo/contrato'],
    ['di_logo_nova_proposta_toast', 'Nova proposta (com toast)', 'admin.html#dialogo/nova-proposta'],
    ['di_logo_novo_contrato_de_pessoa_toast', 'Novo contrato de pessoa (com toast)', 'admin.html#dialogo/novo-contrato'],
  ]],
  ['Web: portal do cliente (portal.html)', [
    ['portal_do_cliente_condom_nio_aurora', 'Portal, Condomínio Aurora', 'portal.html#cliente/aurora'],
    ['portal_do_cliente_mobile_375px', 'Portal, mobile 375 px', 'portal.html#mobile'],
    ['variante_a_aprovar_proposta', 'Variante A: aprovar proposta', 'portal.html#estado/aprovar'],
    ['variante_b_assinar_contrato', 'Variante B: assinar contrato', 'portal.html#estado/assinar'],
    ['variante_c_laudo_pronto', 'Variante C: laudo pronto', 'portal.html#estado/laudo-pronto'],
    ['variante_d_aguardando_equipe', 'Variante D: aguardando a equipe', 'portal.html#estado/aguardando'],
    ['di_logo_e_aprovar_proposta', 'Diálogo: aprovar proposta', 'portal.html#dialogo/aprovar-proposta'],
    ['di_logo_f_pagar_com_pix', 'Diálogo: pagar com Pix', 'portal.html#dialogo/pagar-pix'],
  ]],
  ['App de campo (app.html)', [
    ['login', 'Login', 'app.html#login'],
    ['login_erro', 'Login com erro', 'app.html#login/erro'],
    ['agenda', 'Agenda', 'app.html#agenda'],
    ['agenda_vazia', 'Agenda vazia', 'app.html#agenda/vazia'],
    ['vistoria_em_andamento', 'Vistoria em andamento', 'app.html#andamento'],
    ['novo_apontamento', 'Novo apontamento', 'app.html#novo'],
    ['novo_apontamento_valida_o', 'Novo apontamento, validação', 'app.html#novo/validacao'],
    ['anotar_foto', 'Anotar foto', 'app.html#foto'],
    ['encerrar_vistoria', 'Encerrar vistoria', 'app.html#encerrar'],
    ['vistoria_encerrada', 'Vistoria encerrada', 'app.html#encerrada'],
    ['sincroniza_o', 'Sincronização', 'app.html#sincronizacao'],
    ['prancha_visual_vistoria', 'Prancha visual do app', 'app.html#prancha'],
  ]],
];
