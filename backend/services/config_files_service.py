import os
import pwd
import grp

CONFIG_DIR = "/humanitz/LinuxGSM-master/serverfiles/TSSGame"

ALLOWED_CONFIG_FILES = {
    "F_ConnectedPlayers.txt": "Lista jogadores conectados",
    "WelcomeMessage.txt": "Mensagem ao logar no servidor",
    "PlayerConnectedLog.txt": "Logs dos jogadores conectados",
    "PlayerIDMapped.txt": "Mapeamento de ID dos jogadores",
    "F_BannedPlayers.txt": "Jogadores banidos",
}


def list_files():
    files = []
    for fname, desc in ALLOWED_CONFIG_FILES.items():
        path = os.path.join(CONFIG_DIR, fname)
        if os.path.exists(path):
            files.append({
                "file": fname,
                "label": desc
            })
    return files


def read_file(filename: str) -> str:
    if filename not in ALLOWED_CONFIG_FILES:
        raise PermissionError("Arquivo não permitido")

    path = os.path.join(CONFIG_DIR, filename)

    if not os.path.exists(path):
        raise FileNotFoundError("Arquivo não encontrado")

    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def save_file(filename: str, content: str):
    if filename not in ALLOWED_CONFIG_FILES:
        raise PermissionError("Arquivo não permitido")

    path = os.path.join(CONFIG_DIR, filename)

    if not os.path.exists(path):
        raise FileNotFoundError("Arquivo não encontrado")

    # Grava conteúdo REAL
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)

    # Ajusta permissões para o usuário do jogo
    uid = pwd.getpwnam("humanitz").pw_uid
    gid = grp.getgrnam("humanitz").gr_gid
    os.chown(path, uid, gid)
    os.chmod(path, 0o664)

