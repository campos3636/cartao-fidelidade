# Publicação de atualizações

Para cada publicação futura que alterar o aplicativo, incremente `APP_VERSION` em `index.html` e `version` em `version.json` para o mesmo número crescente. Publique primeiro o `index.html` e confira que a nova versão está disponível no GitHub Pages; depois publique `version.json`. Assim versões antigas avisam os usuários após a nova página estar disponível. Não altere somente um dos dois. O aviso depende de internet e a verificação de minuto funciona enquanto a página está ativa; ao retornar ao aplicativo, verifica novamente.
