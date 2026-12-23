import yaml
from pathlib import Path
from jinja2 import Environment, FileSystemLoader

# Chemins du projet
BASE_DIR = Path(__file__).parent
TEMPLATE_DIR = BASE_DIR / "templates"
OUTPUT_DIR = BASE_DIR / "output"

# Charger les variables YAML
with open(BASE_DIR / "variables.yml", "r") as fichier:
    variables = yaml.safe_load(fichier)

# Charger le modèle Jinja2
env = Environment(
    loader=FileSystemLoader(TEMPLATE_DIR),
    trim_blocks=True,
    lstrip_blocks=True
)

template = env.get_template("playbook.yml.j2")

# Générer le playbook
playbook = template.render(variables)

# Vérifier la syntaxe YAML
yaml.safe_load(playbook)

# Créer le dossier de sortie
OUTPUT_DIR.mkdir(exist_ok=True)

# Enregistrer le playbook généré
fichier_sortie = OUTPUT_DIR / "playbook.yml"

with open(fichier_sortie, "w") as fichier:
    fichier.write(playbook)

print("Playbook Ansible généré avec succès !")
print(f"Fichier : {fichier_sortie}")