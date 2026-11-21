import { corsHeaders } from "./cors.ts";

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { name, email, message, phone } = await req.json();
    const apiKey = Deno.env.get('SENDGRID_API_KEY');

    if (!apiKey) {
      console.warn("SENDGRID_API_KEY is not set. Simulating successful email send.");
      return new Response(JSON.stringify({ success: true, simulated: true }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: 'secretaria@cavaleirosdotemplo2776.com.br' }] }],
        from: { email: 'no-reply@cavaleirosdotemplo2776.com.br', name: 'Site Cavaleiros do Templo' },
        subject: `Novo Contato do Site: ${name}`,
        content: [{
          type: 'text/html',
          value: `
            <h3>Novo contato recebido pelo site</h3>
            <p><strong>Nome:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Telefone:</strong> ${phone || 'Não informado'}</p>
            <p><strong>Mensagem:</strong><br>${message.replace(/\n/g, '<br>')}</p>
          `
        }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`SendGrid API error: ${errorText}`);
    }

    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
      status: 500 
    });
  }
});