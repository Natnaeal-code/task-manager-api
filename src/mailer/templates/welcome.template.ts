
export function welcomeTemplate(name: string): {
  html: string;
  text: string;
} {
  const safeName = name.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character];
  });

  return {
    html: `
      <h1>Welcome, ${safeName}!</h1>
      <p>Your Task Manager account has been created successfully.</p>
      <p>You can now log in and start managing your tasks.</p>
    `,
    text: `Welcome, ${name}! Your Task Manager account has been created successfully. You can now log in and start managing your tasks.`,
  };
}
