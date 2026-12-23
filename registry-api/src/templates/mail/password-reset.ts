export interface PasswordResetTemplateData {
  resetToken: string;
}

export function renderPasswordResetEmail({ resetToken }: PasswordResetTemplateData): {
  subject: string;
  text: string;
  html: string;
} {
  const subject = 'Reset your Boodoo Registry password';

  const text = [
    'You requested a password reset for your Boodoo Registry account.',
    '',
    `Your reset token is: ${resetToken}`,
    '',
    'Run the following command to set a new password (expires in 1 hour):',
    '  create-boodoo reset-password',
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en" data-boodoo-theme="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/boodoo@1.4.7/dist/css/boodoo.min.css" />
  </head>
  <body class="bg-light">
    <main class="container py-2">
      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-6">
          <div class="card shadow-sm">
            <div class="card-header bg-white">
              <p class="fs-lg fw-bold text-primary mb-0">boodoo Registry</p>
            </div>
            <div class="card-body p-1">
              <h1 class="fs-xl fw-semibold mb-0.5">Reset your password</h1>
              <p class="fs-sm text-muted mb-1">
                You requested a password reset for your Boodoo Registry account. Use the reset token below within <strong>1 hour</strong>:
              </p>
              <div class="bg-light border rounded p-0.5 mb-1">
                <p class="fs-sm font-monospace mb-0">${resetToken}</p>
              </div>
              <p class="fs-sm text-muted mb-0.5">
                Run this command in your terminal to set a new password:
              </p>
              <div class="bg-dark text-white rounded p-0.5 mb-1">
                <p class="fs-sm font-monospace mb-0">create-boodoo reset-password</p>
              </div>
              <p class="fs-xs text-muted mb-0">
                If you did not request a password reset, you can safely ignore this email.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  </body>
</html>`;

  return { subject, text, html };
}
