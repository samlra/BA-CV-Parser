from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict
import PyPDF2
import io
import spacy
import numpy as np
import json
from openai import OpenAI
import os
from dotenv import load_dotenv
import logging

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)

app = FastAPI()

# Load environment variables
load_dotenv()

# Initialize OpenRouter client
client = OpenAI(
    api_key=os.getenv("OPENROUTER_API_KEY"),
    base_url="https://openrouter.ai/api/v1",
    default_headers={"HTTP-Referer": "http://localhost:3000", "X-Title": "CV Parser"},
)

# Load the German language model
try:
    nlp = spacy.load("de_core_news_sm")
except OSError:
    raise RuntimeError(
        "The German language model is not installed. Please run: python -m spacy download de_core_news_sm"
    )

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging

class Requirement(BaseModel):
    text: str


# Seniority level criteria for consultant role
CONSULTANT_CRITERIA = {
    "process_modeling": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "sap_core": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Basic",
        "Principal": "Basic",
    },
    "ecc_systems": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "s4_systems": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "ecc_s4_processes": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Advanced",
    },
    "sap_technology": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Advanced",
    },
    "non_sap": {
        "Junior": "Basic",
        "Professional": "Advanced",
        "Senior": "Advanced",
        "Principal": "Advanced",
    },
    "modeling": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "process_management": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Advanced",
    },
    "requirements_engineering": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "project_management": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "energy_industry_general": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Advanced",
    },
    "energy_industry_network": {
        "Junior": "None",
        "Professional": "None",
        "Senior": "Basic",
        "Principal": "Basic",
    },
    "energy_industry_supply": {
        "Junior": "None",
        "Professional": "None",
        "Senior": "Basic",
        "Principal": "Basic",
    },
    "energy_industry_msb": {
        "Junior": "None",
        "Professional": "None",
        "Senior": "Basic",
        "Principal": "Advanced",
    },
    "language_skills": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
}

# Seniority level criteria for developer role
DEVELOPER_CRITERIA = {
    "process_modeling": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "sap_core": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Basic",
        "Principal": "Basic",
    },
    "ecc_systems": {
        "Junior": "None",
        "Professional": "None",
        "Senior": "None",
        "Principal": "Basic",
    },
    "s4_systems": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "ecc_s4_processes": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Basic",
        "Principal": "Basic",
    },
    "sap_technology": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "non_sap": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "modeling": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "process_management": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "requirements_engineering": {
        "Junior": "None",
        "Professional": "Advanced",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
    "energy_industry_general": {
        "Junior": "Basic",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Advanced",
    },
    "energy_industry_network": {
        "Junior": "None",
        "Professional": "None",
        "Senior": "Basic",
        "Principal": "Basic",
    },
    "energy_industry_supply": {
        "Junior": "None",
        "Professional": "None",
        "Senior": "Basic",
        "Principal": "Basic",
    },
    "energy_industry_msb": {
        "Junior": "None",
        "Professional": "None",
        "Senior": "Basic",
        "Principal": "Basic",
    },
    "language_skills": {
        "Junior": "None",
        "Professional": "Basic",
        "Senior": "Advanced",
        "Principal": "Expert",
    },
}

# Additional criteria for specific levels
LEVEL_SPECIFIC_REQUIREMENTS = {
    "Principal": {
        "required_expert": ["requirements_engineering"],
        "required_advanced": [
            "process_modeling",
            "ecc_systems",
            "s4_systems",
            "project_management",
            "energy_industry_general",
            "energy_industry_msb",
        ],
    },
    "Senior": {
        "required_advanced": [
            "process_modeling",
            "ecc_systems",
            "s4_systems",
            "sap_technology",
            "modeling",
            "process_management",
            "requirements_engineering",
        ],
        "required_basic": [
            "energy_industry_general",
            "energy_industry_network",
            "energy_industry_supply",
            "energy_industry_msb",
        ],
    },
    "Professional": {
        "required_basic": [
            "sap_core",
            "ecc_systems",
            "s4_systems",
            "process_management",
            "requirements_engineering",
            "project_management",
            "energy_industry_general",
        ]
    },
    "Junior": {"required_basic": ["ms_office", "process_modeling", "sap_technology"]},
}

# Additional criteria for specific developer levels
DEVELOPER_LEVEL_SPECIFIC_REQUIREMENTS = {
    "Principal": {
        "required_expert": [
            "process_modeling",
            "s4_systems",
            "sap_technology",
            "requirements_engineering",
            "non_sap",
        ],
        "required_advanced": [
            "project_management",
            "process_management",
            "energy_industry_general",
        ],
        "required_basic": [
            "ecc_systems",
            "energy_industry_network",
            "energy_industry_supply",
            "energy_industry_msb",
        ],
    },
    "Senior": {
        "required_advanced": [
            "process_modeling",
            "s4_systems",
            "sap_technology",
            "non_sap",
            "modeling",
            "process_management",
            "requirements_engineering",
        ],
        "required_basic": [
            "energy_industry_general",
            "energy_industry_network",
            "energy_industry_supply",
            "energy_industry_msb",
        ],
    },
    "Professional": {
        "required_advanced": [
            "ms_office",
            "requirements_engineering",
            "project_management",
        ],
        "required_basic": [
            "process_modeling",
            "sap_core",
            "s4_systems",
            "ecc_s4_processes",
            "sap_technology",
            "non_sap",
            "modeling",
            "process_management",
            "energy_industry_general",
        ],
    },
    "Junior": {
        "required_basic": ["ms_office", "sap_technology", "non_sap", "modeling"]
    },
}


def determine_skill_level(text: str) -> Dict[str, str]:
    """
    Determine the skill level for each category based on the CV text.
    Returns a dictionary with skill categories and their levels (None, Basic, Advanced, Expert).
    """
    logging.info("=== Starting Skill Level Determination ===")
    skill_levels = {}
    text = text.lower()

    # Language Skills with reversed logic - assume C1 or above unless explicitly stated otherwise
    language_keywords = {
        "lower_level": [
            r"\ba1\b",
            r"\ba2\b",
            r"\bb1\b",
            r"\bb2\b",
            "basic german",
            "basic deutsch",
            "grundkenntnisse",
            "grundkenntnisse deutsch",
            "grundkenntnisse in deutsch",
            "deutsch grundkenntnisse",
            "anfänger",
            "mittelstufe"
        ],
        "expert_level": [
            "muttersprache",
            "muttersprachler",
            "native",
            "c1",
            "c2",
            "deutsch.*muttersprache",
            "muttersprache.*deutsch",
            "native.*deutsch",
            "deutsch.*native",
            "erstsprache.*deutsch",
            "deutsch.*erstsprache",
            "bilingual.*deutsch",
            "deutsch.*bilingual"
        ]
    }

    # Default language skills to Expert (assuming native/C1+ unless proven otherwise)
    skill_levels["language_skills"] = "Expert"
    logging.info("Default language level set to: Expert")
    
    # Debug logging for language detection
    logging.info("Starting language skills analysis...")
    logging.info("CV Text Sample (first 1000 chars):")
    logging.info("-" * 50)
    logging.info(text[:1000])
    logging.info("-" * 50)
    
    # First check for expert level indicators
    import re
    for pattern in language_keywords["expert_level"]:
        if re.search(pattern, text, re.IGNORECASE):
            logging.info(f"Found expert level language indicator: {pattern}")
            skill_levels["language_skills"] = "Expert"
            break
    
    # Only downgrade if we find explicit mentions of lower levels
    for pattern in language_keywords["lower_level"]:
        if re.search(pattern, text, re.IGNORECASE):
            logging.info(f"Found lower level language indicator: {pattern}")
            skill_levels["language_skills"] = "Basic"
            break
    
    logging.info(f"Final language skill level: {skill_levels['language_skills']}")

    # Return early with just language skills if they're below C1
    if skill_levels["language_skills"] == "Basic":
        logging.info("Language skills below required level (C1) - returning early")
        return {"language_skills": "Basic"}

    # Ensure candidates with language skills 'None' or 'Basic' receive a 0% match
    if skill_levels["language_skills"] in ["None", "Basic"]:
        print("DEBUG: Language skills below required level (C1)")
        return skill_levels

    # Expert level indicators with stronger recognition
    expert_indicators = [
        "expert",
        "lead",
        "leitung",
        "führung",
        "architect",
        "principal",
        "senior",
        "mehrjährige erfahrung",
        "langjährige erfahrung",
        "umfangreiche erfahrung",
        "extensive experience",
        "projektleiter",
        "teamleiter",
        "chief",
        "head of",
        "leiter",
        "manager",
        "berater",
        "solution architect",
        "enterprise architect",
        "technical lead",
        "fachexperte",
        "specialist",
        "spezialist",
        "strategisch",
    ]

    expert_matches = sum(1 for indicator in expert_indicators if indicator in text)
    is_expert_level = expert_matches >= 3

    # Similar company experience assessment with stronger weighting
    similar_companies = [
        "convista",
        "koenig.solutions",
        "incept4",
        "cronos",
        "intense ag",
        "hochfrequenz",
        "dsc unternehmensberatung",
        "power reply",
        "nea gruppe",
        "cerebricks",
        "energy4u",
        "nexus nova",
        "demando",
        "adesso orange",
    ]

    company_matches = sum(1 for company in similar_companies if company in text)
    if company_matches > 1:
        skill_levels["similar_company_experience"] = "Expert"
    elif company_matches > 0:
        skill_levels["similar_company_experience"] = "Advanced"
    else:
        skill_levels["similar_company_experience"] = "Basic"

    # Location assessment
    location_keywords = {
        "mannheim": ["mannheim", "ludwigshafen", "heidelberg"],
        "rhein_neckar": ["rhein-neckar", "rhein neckar", "metropolregion"],
        "frankfurt": ["frankfurt", "main-taunus", "rhein-main"],
        "nrw": ["düsseldorf", "wuppertal", "nrw", "nordrhein-westfalen"],
        "thueringen": ["thüringen", "erfurt", "jena", "gera"],
    }

    location_matches = sum(
        1
        for region in location_keywords.values()
        for keyword in region
        if keyword in text
    )

    if location_matches > 0:
        skill_levels["location"] = "Advanced"
    else:
        skill_levels["location"] = "Basic"

    # Education with enhanced recognition
    education_keywords = {
        "expert": ["promotion", "doktor", "dr.", "phd", "master", "diplom"],
        "advanced": ["hochschulabschluss", "universität", "studium", "bachelor"],
        "basic": ["ausbildung", "berufsausbildung", "fachhochschule"],
    }

    if any(kw in text for kw in education_keywords["expert"]):
        skill_levels["education"] = "Expert"
    elif any(kw in text for kw in education_keywords["advanced"]):
        skill_levels["education"] = "Advanced"
    elif any(kw in text for kw in education_keywords["basic"]):
        skill_levels["education"] = "Basic"

    # Soft Skills with enhanced recognition
    soft_skills_keywords = {
        "expert": [
            "führungserfahrung",
            "personalverantwortung",
            "teamleitung",
            "mentoring",
        ],
        "advanced": ["projektleitung", "kundenberatung", "verhandlung", "präsentation"],
        "basic": ["teamfähigkeit", "engagement", "kundenorientierung"],
    }

    if any(kw in text for kw in soft_skills_keywords["expert"]):
        skill_levels["soft_skills"] = "Expert"
    elif any(kw in text for kw in soft_skills_keywords["advanced"]):
        skill_levels["soft_skills"] = "Advanced"
    elif any(kw in text for kw in soft_skills_keywords["basic"]):
        skill_levels["soft_skills"] = "Basic"

    # MS Office skills
    if "ms office" in text or "microsoft office" in text:
        if "expert" in text or "sehr gut" in text:
            skill_levels["ms_office"] = "Expert"
        elif "fortgeschritten" in text or "advanced" in text:
            skill_levels["ms_office"] = "Advanced"
        else:
            skill_levels["ms_office"] = "Basic"

    # Process modeling with enhanced recognition
    process_modeling_tools = [
        "camunda",
        "signavio",
        "bpmn",
        "prozessmodellierung",
        "aris",
    ]
    if any(tool in text for tool in process_modeling_tools):
        if is_expert_level or "prozessoptimierung" in text:
            skill_levels["process_modeling"] = "Expert"
        elif "fortgeschritten" in text or "advanced" in text:
            skill_levels["process_modeling"] = "Advanced"
        else:
            skill_levels["process_modeling"] = "Basic"

    # SAP Core and ECC Systems with enhanced recognition
    if "sap" in text:
        if is_expert_level:
            skill_levels["sap_core"] = "Expert"
        else:
            skill_levels["sap_core"] = "Advanced"

        # Check ECC systems expertise
        ecc_keywords = ["is-u", "idex", "im4g", "sap ecc"]
        ecc_matches = sum(1 for keyword in ecc_keywords if keyword in text)
        if ecc_matches >= 2 and is_expert_level:
            skill_levels["ecc_systems"] = "Expert"
        elif ecc_matches >= 1:
            skill_levels["ecc_systems"] = "Advanced"
        elif "ecc" in text:
            skill_levels["ecc_systems"] = "Basic"

    # S/4 Systems with enhanced recognition
    s4_keywords = ["s/4", "s4", "s4hana", "s/4 hana", "utilities", "maco", "ucom"]
    s4_matches = sum(1 for keyword in s4_keywords if keyword in text)
    if s4_matches >= 3 and is_expert_level:
        skill_levels["s4_systems"] = "Expert"
    elif s4_matches >= 2:
        skill_levels["s4_systems"] = "Advanced"
    elif s4_matches >= 1:
        skill_levels["s4_systems"] = "Basic"

    # ECC and S/4 Processes with enhanced recognition
    process_keywords = [
        "stammdaten",
        "datenmodelle",
        "messkonzepte",
        "geräteverwaltung",
        "edm",
        "abrechnung",
        "fakturierung",
        "fi-ca",
        "mos-billing",
        "memi",
        "eeg billing",
    ]
    process_matches = sum(1 for keyword in process_keywords if keyword in text)
    if process_matches >= 5 and is_expert_level:
        skill_levels["ecc_s4_processes"] = "Expert"
    elif process_matches >= 3:
        skill_levels["ecc_s4_processes"] = "Advanced"
    elif process_matches >= 1:
        skill_levels["ecc_s4_processes"] = "Basic"

    # SAP Technology with enhanced recognition
    tech_keywords = {
        "transport": ["transportverwaltung", "transport management"],
        "rap": ["rap", "rest application programming"],
        "cap": ["cap", "cloud application programming"],
        "btp": ["btp", "business technology platform"],
        "fiori": ["fiori", "cds", "core data services"],
        "abap": ["abap", "abap oo"],
        "integration": ["integration platform", "cpi"],
    }

    tech_matches = {
        category: sum(1 for kw in keywords if kw in text)
        for category, keywords in tech_keywords.items()
    }

    total_matches = sum(tech_matches.values())
    if total_matches >= 5 and is_expert_level:
        skill_levels["sap_technology"] = "Expert"
    elif total_matches >= 3:
        skill_levels["sap_technology"] = "Advanced"
    elif total_matches >= 1:
        skill_levels["sap_technology"] = "Basic"

    # Non-SAP Technologies with enhanced recognition
    nonsap_keywords = {
        "programming": ["java", "javascript", "nodejs", "python", "flask", "django"],
        "web": ["html", "css", "soap", "rest", "odata", "soa"],
        "architecture": [
            "solution design",
            "software-architektur",
            "software-lifecycle",
        ],
        "devops": [
            "ci/cd",
            "unit tests",
            "integration tests",
            "testdriven development",
        ],
        "database": ["nosql", "sql"],
    }

    nonsap_matches = {
        category: sum(1 for kw in keywords if kw in text)
        for category, keywords in nonsap_keywords.items()
    }

    total_nonsap = sum(nonsap_matches.values())
    if total_nonsap >= 8 and is_expert_level:
        skill_levels["non_sap"] = "Expert"
    elif total_nonsap >= 5:
        skill_levels["non_sap"] = "Advanced"
    elif total_nonsap >= 2:
        skill_levels["non_sap"] = "Basic"

    # Modeling with enhanced recognition
    modeling_keywords = ["bpmn", "uml", "enterprise architecture"]
    modeling_matches = sum(1 for keyword in modeling_keywords if keyword in text)
    if modeling_matches >= 2 and is_expert_level:
        skill_levels["modeling"] = "Expert"
    elif modeling_matches >= 1:
        skill_levels["modeling"] = "Advanced"
    elif "modellierung" in text:
        skill_levels["modeling"] = "Basic"

    # Process Management with enhanced recognition
    process_mgmt_keywords = {
        "expert": ["prozessoptimierung", "change management", "transformation"],
        "advanced": ["prozessanalyse", "prozessbeschreibung"],
        "basic": ["testfälle", "testkoordination", "testen"],
    }

    if any(kw in text for kw in process_mgmt_keywords["expert"]) and is_expert_level:
        skill_levels["process_management"] = "Expert"
    elif any(kw in text for kw in process_mgmt_keywords["advanced"]):
        skill_levels["process_management"] = "Advanced"
    elif any(kw in text for kw in process_mgmt_keywords["basic"]):
        skill_levels["process_management"] = "Basic"

    # Requirements Engineering with enhanced recognition
    req_eng_keywords = {
        "expert": [
            "anforderungsmanagement",
            "requirements engineering",
            "spezifikation",
        ],
        "advanced": ["fachkonzept", "technisches konzept", "anforderungsdefinition"],
        "basic": ["lastenheft", "pflichtenheft"],
    }

    if any(kw in text for kw in req_eng_keywords["expert"]) and is_expert_level:
        skill_levels["requirements_engineering"] = "Expert"
    elif any(kw in text for kw in req_eng_keywords["advanced"]):
        skill_levels["requirements_engineering"] = "Advanced"
    elif any(kw in text for kw in req_eng_keywords["basic"]):
        skill_levels["requirements_engineering"] = "Basic"

    # Project Management with enhanced recognition
    pm_keywords = {
        "expert": ["portfoliomanagement", "programm management", "multi-project"],
        "advanced": ["projektleitung", "scrum master", "agile coach"],
        "basic": ["scrum", "kanban", "wasserfall", "projektplanung"],
    }

    if any(kw in text for kw in pm_keywords["expert"]) and is_expert_level:
        skill_levels["project_management"] = "Expert"
    elif any(kw in text for kw in pm_keywords["advanced"]):
        skill_levels["project_management"] = "Advanced"
    elif any(kw in text for kw in pm_keywords["basic"]):
        skill_levels["project_management"] = "Basic"

    # Energy Industry General with enhanced recognition
    energy_keywords = {
        "expert": ["energiemarkt", "energiewende", "regulierung"],
        "advanced": ["kundenservice", "messdatenmanagement", "marktkommunikation"],
        "basic": ["messkonzepte", "wechselprozesse", "gpke", "geli", "wim"],
    }

    if any(kw in text for kw in energy_keywords["expert"]) and is_expert_level:
        skill_levels["energy_industry_general"] = "Expert"
    elif any(kw in text for kw in energy_keywords["advanced"]):
        skill_levels["energy_industry_general"] = "Advanced"
    elif any(kw in text for kw in energy_keywords["basic"]):
        skill_levels["energy_industry_general"] = "Basic"

    # Energy Industry Network
    network_keywords = ["netzabrechnung", "einspeiserabrechnung", "netznutzung"]
    if any(kw in text for kw in network_keywords) and is_expert_level:
        skill_levels["energy_industry_network"] = "Expert"
    elif any(kw in text for kw in network_keywords):
        skill_levels["energy_industry_network"] = "Advanced"

    # Energy Industry Supply
    supply_keywords = ["crm", "rechnungseingangsprüfung", "endkundenabrechnung"]
    if any(kw in text for kw in supply_keywords) and is_expert_level:
        skill_levels["energy_industry_supply"] = "Expert"
    elif any(kw in text for kw in supply_keywords):
        skill_levels["energy_industry_supply"] = "Advanced"

    # Energy Industry MSB with enhanced recognition
    msb_keywords = {
        "expert": ["smart meter strategie", "msb transformation"],
        "advanced": ["smart meter rollout", "gateway administration"],
        "basic": ["gdew", "msbg", "gateway", "mdm"],
    }

    if any(kw in text for kw in msb_keywords["expert"]) and is_expert_level:
        skill_levels["energy_industry_msb"] = "Expert"
    elif any(kw in text for kw in msb_keywords["advanced"]):
        skill_levels["energy_industry_msb"] = "Advanced"
    elif any(kw in text for kw in msb_keywords["basic"]):
        skill_levels["energy_industry_msb"] = "Basic"

    # Set default "None" for any missing categories
    for category in DEVELOPER_CRITERIA.keys():
        if category not in skill_levels:
            skill_levels[category] = "None"

    return skill_levels


def determine_seniority_level(
    skill_levels: Dict[str, str], role: str = "consultant"
) -> str:
    """
    Determine the overall seniority level based on skill levels.
    Returns "Junior", "Professional", "Senior", or "Principal".

    Args:
        skill_levels: Dictionary of skill categories and their levels
        role: Either "consultant" or "developer"
    """
    # Ensure no higher seniority level for language skills below C1
    if skill_levels["language_skills"] == "None":
        return "Junior"

    # Select the appropriate criteria based on role
    criteria = CONSULTANT_CRITERIA if role == "consultant" else DEVELOPER_CRITERIA
    level_requirements = (
        LEVEL_SPECIFIC_REQUIREMENTS
        if role == "consultant"
        else DEVELOPER_LEVEL_SPECIFIC_REQUIREMENTS
    )

    # Initialize score for each level
    level_scores = {"Principal": 0, "Senior": 0, "Professional": 0, "Junior": 0}

    # Helper function to convert level to numeric value with weighted scoring
    def level_to_score(level: str) -> float:
        return {
            "None": 0.0,
            "Basic": 1.0,
            "Advanced": 2.5,  # Increased weight for Advanced
            "Expert": 4.0,  # Increased weight for Expert
        }[level]

    # Calculate scores for each level with weighted requirements
    for level, requirements in level_requirements.items():
        score = 0
        total_possible = 0

        # Check expert level requirements (highest weight)
        if "required_expert" in requirements:
            weight = 3.0  # Higher weight for expert requirements
            for skill in requirements["required_expert"]:
                total_possible += (
                    weight * 4.0
                )  # Maximum possible score for expert level
                score += weight * level_to_score(skill_levels.get(skill, "None"))

        # Check advanced level requirements
        if "required_advanced" in requirements:
            weight = 2.0  # Medium weight for advanced requirements
            for skill in requirements["required_advanced"]:
                total_possible += weight * 4.0  # Maximum possible score
                score += weight * level_to_score(skill_levels.get(skill, "None"))

        # Check basic level requirements
        if "required_basic" in requirements:
            weight = 1.0  # Base weight for basic requirements
            for skill in requirements["required_basic"]:
                total_possible += weight * 4.0  # Maximum possible score
                score += weight * level_to_score(skill_levels.get(skill, "None"))

        # Calculate percentage score for this level
        if total_possible > 0:
            percentage = (score / total_possible) * 100
            level_scores[level] = percentage

    # Experience detection with more specific patterns
    years_experience = 0
    cv_text = str(skill_levels).lower()

    # Check for explicit year mentions
    experience_patterns = [
        r"(\d+)\s*(?:jahre|year|jr)",
        r"(?:über|more than)\s*(\d+)\s*(?:jahre|year)",
        r"(\d+)\+\s*(?:jahre|year)",
    ]

    import re

    for pattern in experience_patterns:
        matches = re.findall(pattern, cv_text)
        if matches:
            try:
                years = max(int(match) for match in matches)
                years_experience = max(years_experience, years)
            except ValueError:
                continue

    # Check for expert/senior indicators
    expert_indicators = [
        "expert",
        "lead",
        "leitung",
        "führung",
        "architect",
        "principal",
        "senior",
        "mehrjährige erfahrung",
        "langjährige erfahrung",
        "umfangreiche erfahrung",
        "extensive experience",
    ]

    expert_matches = sum(1 for indicator in expert_indicators if indicator in cv_text)
    if expert_matches >= 3:
        years_experience = max(years_experience, 8)
    elif expert_matches >= 2:
        years_experience = max(years_experience, 5)

    # Adjust scores based on experience with higher impact
    if years_experience >= 8:
        level_scores["Principal"] += 35  # Increased bonus for Principal
        level_scores["Senior"] += 20
    elif years_experience >= 5:
        level_scores["Senior"] += 35  # Increased bonus for Senior
        level_scores["Professional"] += 15
    elif years_experience >= 3:
        level_scores["Professional"] += 25

    # ENHANCED: Experience-based overrides for senior and principal levels
    # This ensures that candidates with significant experience are properly classified
    if years_experience >= 10:
        logging.debug(f"Experience-based override: Principal (10+ years)")
        return "Principal"
    elif years_experience >= 7:
        logging.debug(f"Experience-based override: Senior (7+ years)")
        return "Senior"
    elif years_experience >= 5 and expert_matches >= 2:
        logging.debug(
            f"Experience-based override: Senior (5+ years with expert indicators)"
        )
        return "Senior"

    # Set adjusted thresholds for each level
    thresholds = {
        "Principal": 65,  # Further lowered to recognize experienced candidates
        "Senior": 55,  # Further lowered to recognize experienced candidates
        "Professional": 45,  # Further lowered to recognize experienced candidates
        "Junior": 0,  # No threshold for Junior
    }

    # Log the initial skill levels and role
    logging.debug(f"Skill Levels: {skill_levels}")
    logging.debug(f"Role: {role}")

    # Log the calculated scores for each level
    logging.debug(f"Level Scores: {level_scores}")

    # Log the detected years of experience
    logging.debug(f"Years of Experience: {years_experience}")

    # Determine the highest level that meets its threshold
    for level, threshold in thresholds.items():
        if level_scores[level] >= threshold:
            logging.debug(f"Determined Level: {level}")
            return level

    logging.debug("Determined Level: Junior")
    return "Junior"


def level_meets_requirement(actual: str, required: str) -> bool:
    """
    Check if the actual skill level meets the required level.
    """
    levels = ["None", "Basic", "Advanced", "Expert"]
    return levels.index(actual) >= levels.index(required)


def extract_text_from_pdf(file_content: bytes) -> str:
    logging.info("Starting PDF text extraction")
    try:
        logging.info(f"PDF content size: {len(file_content)} bytes")
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        logging.info(f"Successfully created PDF reader object")
        logging.info(f"Number of pages in PDF: {len(pdf_reader.pages)}")
        
        text = ""
        for i, page in enumerate(pdf_reader.pages):
            page_text = page.extract_text()
            text += page_text
            logging.info(f"Extracted {len(page_text)} characters from page {i+1}")
        
        logging.info(f"Total extracted text length: {len(text)} characters")
        return text.lower()
    except Exception as e:
        logging.error(f"Error extracting text from PDF: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=400, detail=f"Error extracting text from PDF: {str(e)}"
        )


def get_ai_analysis(cv_text: str, requirements: List[dict], role: str = "consultant") -> dict:
    logging.info("Starting CV analysis with GPT-3.5 Turbo")
    try:
        # Format requirements text
        requirements_text = "\n".join([f"- {req['text']}" for req in requirements])

        # Create a focused prompt for CV analysis
        prompt = f"""Analyze this CV for a {role} position based on these requirements.

CV Text:
{cv_text}

Requirements:
{requirements_text}

CRITICAL REQUIREMENTS:
1. German language proficiency must be C1 or higher. If lower (A1, A2, B1, B2), set overall_score to 0%.
2. Evaluate technical skills and experience based on the CV content.
3. Consider years of experience and project roles.
4. Check for energy industry knowledge.

Please provide a JSON response with:
{{
    "overall_score": (0-100),
    "seniority_level": "Junior/Professional/Senior/Principal",
    "requirement_matches": [
        {{
            "requirement": "requirement text",
            "match_percentage": (0-100),
            "explanation": "brief explanation"
        }}
    ],
    "summary": "brief analysis summary",
    "key_strengths": ["strength1", "strength2", "strength3"],
    "improvement_areas": ["area1", "area2"]
}}"""

        # Call GPT-3.5 Turbo
        response = client.chat.completions.create(
            model="openai/gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a CV analysis expert for the energy industry."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            max_tokens=1000
        )

        # Parse the response
        response_content = response.choices[0].message.content.strip()
        logging.info("Received response from GPT-3.5 Turbo")
        
        try:
            ai_response = json.loads(response_content)
            logging.info(f"Analysis complete. Overall score: {ai_response.get('overall_score')}%")
            return ai_response
            
        except json.JSONDecodeError as e:
            logging.error(f"Error parsing GPT response: {e}")
            return {
                "overall_score": 0,
                "seniority_level": "Error",
                "summary": "Error analyzing CV. Please try again.",
                "requirement_matches": [],
                "key_strengths": [],
                "improvement_areas": []
            }
            
    except Exception as e:
        logging.error(f"Error in CV analysis: {e}")
        return {
            "overall_score": 0,
            "seniority_level": "Error",
            "summary": "Error analyzing CV. Please try again.",
            "requirement_matches": [],
            "key_strengths": [],
            "improvement_areas": []
        }


def calculate_semantic_similarity(cv_text: str, requirement: str) -> float:
    try:
        # Verarbeitung der Texte mit spaCy:
        # Der Text wird in ein Doc-Objekt umgewandelt, das eine Vektorrepräsentation (Embedding) enthält.
        cv_doc = nlp(cv_text)
        req_doc = nlp(requirement)

        # Berechnung der Ähnlichkeit als Kosinusähnlichkeit zwischen den Vektoren
        similarity = cv_doc.similarity(req_doc)

        # Normalisierung des Ähnlichkeitswerts auf einen Prozentbereich (0 bis 100)
        score = max(min(similarity * 100, 100), 0)

        return score
    except Exception as e:
        print(f"Error calculating similarity: {str(e)}")
        return 0.0


@app.post("/analyze")
async def analyze_cv(
    file: UploadFile = File(...),
    requirements: str = Query(None),
    role: str = Query("consultant"),
):
    logging.info(f"Starting analysis of CV file: {file.filename}")
    logging.info(f"File content type: {file.content_type}")
    logging.info(f"Selected role: {role}")
    
    try:
        if not file.content_type == "application/pdf":
            logging.error(f"Invalid file type: {file.content_type}")
            raise HTTPException(status_code=400, detail="Only PDF files are accepted")
            
        logging.info(f"=== Starting CV Analysis ===")
        
        # Read and extract text from PDF
        contents = await file.read()
        logging.info(f"Successfully read file contents, size: {len(contents)} bytes")
        
        cv_text = extract_text_from_pdf(contents)
        
        # Log first 500 characters of CV text
        logging.info("Extracted CV text (first 500 chars):")
        logging.info("-" * 50)
        logging.info(cv_text[:500])
        logging.info("-" * 50)

        # Parse requirements from query string
        requirements_list = []
        if requirements:
            logging.info("Processing requirements:")
            requirements_lines = requirements.split("\n")
            requirements_list = [
                {"text": line.strip()} for line in requirements_lines if line.strip()
            ]
            for req in requirements_list[:5]:  # Log first 5 requirements
                logging.info(f"- {req['text']}")
            if len(requirements_list) > 5:
                logging.info(f"... and {len(requirements_list) - 5} more requirements")

        # Get AI analysis with role parameter
        logging.info("Starting AI analysis...")
        results = get_ai_analysis(cv_text, requirements_list, role)
        
        # Log analysis results
        logging.info("=== Analysis Results ===")
        logging.info(f"Overall Score: {results.get('overall_score', 0)}%")
        logging.info(f"Seniority Level: {results.get('seniority_level', 'Unknown')}")
        if results.get('key_strengths'):
            logging.info("Key Strengths:")
            for strength in results['key_strengths']:
                logging.info(f"- {strength}")
        if results.get('improvement_areas'):
            logging.info("Improvement Areas:")
            for area in results['improvement_areas']:
                logging.info(f"- {area}")
        logging.info("=" * 50)
        
        return results
    except Exception as e:
        logging.error(f"Error during CV analysis: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
