module.exports = {
  version: "7.0",
  menu: async (kernel, info) => {
    if (info.running("start.json")) {
      return [{ default: true, icon: "fa-solid fa-desktop", text: "Studio en cours", href: "start.json" }]
    }
    if (info.exists("app/Open Generative AI.exe")) {
      return [{ default: true, icon: "fa-solid fa-play", text: "Ouvrir le studio", href: "start.json" }]
    }
    return [{ default: true, icon: "fa-solid fa-download", text: "Installer le studio", href: "install.json" }]
  }
}
