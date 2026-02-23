const renderView = async (viewName: string) => {
    const baseString = await Bun.file(`${import.meta.dir}/../views/base.html`).text();
    const fragmentString = await Bun.file(`${import.meta.dir}/../views/${viewName}.html`).text();
    const finalHtml = baseString.replace(
        '<main></main>',
        `<main>${fragmentString}</main>`
    )
    return new Response(finalHtml, {
        headers: {
            'Content-Type': "text/html"
        }
    })
}

export default renderView