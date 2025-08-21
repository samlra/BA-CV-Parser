import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Chip,
  Alert,
  Tabs,
  Tab,
  useTheme,
  alpha,
  IconButton,
  CssBaseline,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Stack,
  Slider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ListItemIcon,
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { UploadFile, Add as AddIcon, Delete as DeleteIcon, DarkMode, LightMode, Settings as SettingsIcon, CheckCircle, TrendingUp } from '@mui/icons-material';
import axios from 'axios';
import InfoIcon from '@mui/icons-material/Info';
import Tooltip from '@mui/material/Tooltip';

// Predefined requirements for different roles
const jobRoleRequirements = {
  developer: [
            // Sprachkenntnisse
            "Sehr gute Deutschkenntnisse (C1, Sehr Gut, Muttersprache, fließend, verhandlungssicher), sonst 0% Gesamtbewertung und Prüfung beenden",
            "Englischkenntnisse",
    // MS Office
    "Microsoft Office Kenntnisse",
        // Prozessmodellierung
    "Prozessmodellierung",
        // SAP Core und Basis
    "SAP Core und Basis Kenntnisse",
        // ECC Systeme
    "SAP IS-U Kenntnisse",
    "IDEX-Framework Erfahrung",
        // S/4 Systeme
    "S/4 Utilities Expertise",
    "MaCo Cloud (APE) /UCOM Kenntnisse",
        // ECC und S/4 Prozesse
    "Stammdaten/Datenmodelle und Messkonzepte",
    "Geräteverwaltung",
    "EDM Expertise",
    "Abrechnungs- und Fakturierungsprozesse",
    "FI-CA Kenntnisse",
    "MOS-Billing inkl. MaKo",
    "MeMi inkl. MaKo",
    "EEG Billing",
        // SAP Technologie und Development Framework
    "SAP-Transportverwaltung",
    "RAP - Rest Application Programming Model",
    "CAP - Cloud Application Programming Model",
    "BTP (Business Technology Platform) Kenntnisse",
    "Fiori und Core Data Views (CDS)",
    "ABAP, ABAP OO",
    "BTP / Integration Platform / CPI",
        // NonSAP Technologies
    "JavaScript, NodeJS, bower",
    "Python, Jupyter Notebook, Pandas",
    "HTML, CSS",
    "SOAP Webservices",
    "REST/OData",
    "SOA",
    "Solution Design/-Architektur",
    "Software-Architektur",
    "Software-Lifecycle",
    "CI/CD",
    "SQL Datenbanken",
        // Modellierung
    "BPMN Kenntnisse",
    "UML Kenntnisse",
        // Requirements Engineering
    "Fachkonzepterstellung",
    "Erstellung Technisches Konzept",
    "Anforderungsdefinition/-management",
    "Lastenheft- und Pflichtenhefterstellung",
        // Projektmanagement
    "Scrum und Kanban",
    "Trainingsdesign und -durchführung",
    "Erstellung und Pflege von Projekt-, Zeit-, Ressourcenplänen",
        // Energiewirtschaft Allgemein
    "Kundenservice in der Energiewirtschaft",
    "Messdatenmanagement",
    "Marktkommunikation",
    "Messkonzepte und komplexe Messstellen",
    "Wechselprozesse (GPKE, GeLi Gas, WiM)",
    "Energiemengenbilanzierung/EDM (MaBiS/GaBi Gas)",
    "EnWG Kenntnisse",
        // Energiewirtschaft Netz
    "Netzabrechnung",
    "Einspeiserabrechnung",
        // Energiewirtschaft Lieferant
    "CRM in der Energiewirtschaft",
    "Rechnungseingangsprüfung",
    "Endkundenabrechnung",
        // Energiewirtschaft MSB
    "Smart Meter",
    "GDEW, MsbG Kenntnisse",
    "MDM - Meter Data Management",
    "Workforcemanagement und Ablesung",
        // Ausbildung
    "Hochschulabschluss oder vergleichbare Qualifikation",
        // Soft Skills
    "Hohes Engagement",
    "Ausgeprägte Teamfähigkeit",
    "Starke Kundenorientierung",
        // Standort
    "Standort: Bevorzugt Region Mannheim, Rhein-Neckar-Region und alles im Umkreis, auch Düsseldorf/Wuppertal oder Thüringen",
        // Ähnliche Unternehmen
    "Erfahrung in vergleichbaren Unternehmen (z.B. Convista, koenig.solutions, incept4, cronos, INTENSE AG, Hochfrequenz, DSC, Power Reply, NEA Gruppe, cerebricks, ENERGY4U, Nexus Nova, DEMANDO, adesso orange)",
  ],
  consultant: [
    // Ausbildung und Sprachen
      "Hochschulabschluss oder vergleichbare Qualifikation",
      "Sehr gute Deutschkenntnisse (C1, Sehr Gut, Muttersprache, fließend, verhandlungssicher), sonst 0% Match und Prüfung beenden",
      "Englischkenntnisse",
    // MS Office
    "Microsoft Office Kenntnisse",
        // Prozessmodellierung
    "Erfahrung mit Prozessmodellierung (z.B. Camunda, Signavio)",
    "BPMN und UML Kenntnisse",
        // SAP Core und Basis
    "SAP Core und Basis Kenntnisse",
        // ECC
    "SAP IS-U Erfahrung",
    "IDEX-Framework Kenntnisse",
    "IM4G Erfahrung",
        // S/4
    "S/4 Utilities Expertise",
    "MaCo Cloud (APE) /UCOM Kenntnisse",
        // ECC und S/4 Prozesse
    "Erfahrung mit Stammdaten/Datenmodellen und Messkonzepten",
    "Kenntnisse in Geräteverwaltung",
    "EDM Expertise",
    "Abrechnungs- und Fakturierungsprozesse",
    "FI-CA Kenntnisse",
    "MOS-Billing inkl. MaKo",
    "MeMi inkl. MaKo",
    "EEG Billing",
        // SAP Technologie
    "BTP (Business Technology Platform)",
    "Fiori und Core Data Views (CDS)",
    "ABAP, ABAP OO",
    "BTP / Integration Platform / CPI",
        // NonSAP
    "HTML, CSS",
    "REST/OData",
    "SOA",
    "Solution Design/-Architektur",
    "Software-Architektur",
    "Software-Lifecycle",
    "SQL Datenbanken",
        // Prozessmanagement
    "Prozessanalyse und Prozessbeschreibung",
    "Testen, Testfälle, Testkoordination",
        // Requirements Engineering
    "Fachkonzepterstellung",
    "Erstellung Technisches Konzept",
    "Anforderungsdefinition/-management",
    "Lastenheft- und Pflichtenhefterstellung",
        // Projektmanagement
    "Make or Buy Analyse",
    "Kosten-Nutzen-Bewertung",
    "Scrum und Kanban",
    "Durchführung von fit/gap Workshops",
    "Trainingsdesign und -durchführung",
    "Erstellung und Pflege von Projekt-, Zeit-, Ressourcenplänen",
        // Energiewirtschaft Allgemein
    "Kundenservice in der Energiewirtschaft",
    "Messdatenmanagement",
    "Marktkommunikation",
    "Messkonzepte und komplexe Messstellen",
    "Wechselprozesse (GPKE, GeLi Gas, WiM)",
    "Energiemengenbilanzierung/EDM (MaBiS/GaBi Gas)",
    "EnWG Kenntnisse",
        // Energiewirtschaft Netz
    "Netzabrechnung",
    "Einspeiserabrechnung",
        // Energiewirtschaft Lieferant
    "CRM in der Energiewirtschaft",
    "Rechnungseingangsprüfung",
    "Endkundenabrechnung",
        // Energiewirtschaft MSB
    "Smart Meter",
    "GDEW, MsbG Kenntnisse",
    "MDM - Meter Data Management",
    "Workforcemanagement und Ablesung",
        // Soft Skills
    "Hohes Engagement",
    "Ausgeprägte Teamfähigkeit",
    "Starke Kundenorientierung",
        // Standort
    "Standort: Bevorzugt Region Mannheim, Rhein-Neckar-Region und alles im Umkreis, auch Düsseldorf/Wuppertal oder Thüringen",
        // Ähnliche Unternehmen
    "Erfahrung in vergleichbaren Unternehmen (z.B. Convista, koenig.solutions, incept4, cronos, INTENSE AG, Hochfrequenz, DSC, Power Reply, NEA Gruppe, cerebricks, ENERGY4U, Nexus Nova, DEMANDO, adesso orange)",
  ],
  business_consultant: [
    // Sprachkenntnisse
    "Sehr gute Deutschkenntnisse (C1, Sehr Gut, Muttersprache, fließend, verhandlungssicher), sonst 0% Gesamtbewertung und Prüfung beenden",
    
    // Fachliche Expertise
    "Energiewirtschaftliche Prozesse",
    "Digitalisierung der Energiewende",
    "Netz- und Messstellenbetrieb",
    
    // Spezifische Kenntnisse
    "Energiemarkt-Regelwerke (BDEW, BNetzA, iMS, GPKE, edi@energy)",
    "Abrechnung & Fakturierung (FI-CA, MOS-, EEG-Billing)",
    "Design und Implementierung von IT-Systemen",
    
    // Methodische Kompetenzen
    "Prozessmodellierung",
    "Prozessberatung",
    "Prozessoptimierung",
    "Change Management",
    "Workshopleitung",
    
    // Standort
    "Standort: Bevorzugt Region Mannheim, Rhein-Neckar-Region und alles im Umkreis, auch Düsseldorf/Wuppertal oder Thüringen",
    
    // Ähnliche Unternehmen
    "Erfahrung in vergleichbaren Unternehmen (z.B. Convista, koenig.solutions, incept4, cronos, INTENSE AG, Hochfrequenz, DSC, Power Reply, NEA Gruppe, cerebricks, ENERGY4U, Nexus Nova, DEMANDO, adesso orange)"
  ]
};

// Update the theme configuration
const getDesignTokens = (mode) => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          // Light mode palette
    primary: {
            main: '#2e7d32',
    },
    secondary: {
            main: '#7b1fa2',
    },
    background: {
            default: '#f5f5f5',
            paper: '#ffffff',
          },
        }
      : {
          // Dark mode palette
          primary: {
            main: '#4caf50',
          },
          secondary: {
            main: '#ba68c8',
          },
          background: {
            default: '#121212',
            paper: '#1e1e1e',
          },
        }),
  },
  // Add custom shadows array
  shadows: [
    'none',
    '0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)',
    '0px 3px 1px -2px rgba(0,0,0,0.2),0px 2px 2px 0px rgba(0,0,0,0.14),0px 1px 5px 0px rgba(0,0,0,0.12)',
    '0px 3px 3px -2px rgba(0,0,0,0.2),0px 3px 4px 0px rgba(0,0,0,0.14),0px 1px 8px 0px rgba(0,0,0,0.12)',
    '0px 2px 4px -1px rgba(0,0,0,0.2),0px 4px 5px 0px rgba(0,0,0,0.14),0px 1px 10px 0px rgba(0,0,0,0.12)',
    '0px 3px 5px -1px rgba(0,0,0,0.2),0px 5px 8px 0px rgba(0,0,0,0.14),0px 1px 14px 0px rgba(0,0,0,0.12)',
    '0px 3px 5px -1px rgba(0,0,0,0.2),0px 6px 10px 0px rgba(0,0,0,0.14),0px 1px 18px 0px rgba(0,0,0,0.12)',
    '0px 4px 5px -2px rgba(0,0,0,0.2),0px 7px 10px 1px rgba(0,0,0,0.14),0px 2px 16px 1px rgba(0,0,0,0.12)',
    '0px 5px 5px -3px rgba(0,0,0,0.2),0px 8px 10px 1px rgba(0,0,0,0.14),0px 3px 14px 2px rgba(0,0,0,0.12)',
    '0px 5px 6px -3px rgba(0,0,0,0.2),0px 9px 12px 1px rgba(0,0,0,0.14),0px 3px 16px 2px rgba(0,0,0,0.12)',
    '0px 6px 6px -3px rgba(0,0,0,0.2),0px 10px 14px 1px rgba(0,0,0,0.14),0px 4px 18px 3px rgba(0,0,0,0.12)',
    '0px 6px 7px -4px rgba(0,0,0,0.2),0px 11px 15px 1px rgba(0,0,0,0.14),0px 4px 20px 3px rgba(0,0,0,0.12)',
    '0px 7px 8px -4px rgba(0,0,0,0.2),0px 12px 17px 2px rgba(0,0,0,0.14),0px 5px 22px 4px rgba(0,0,0,0.12)',
    '0px 7px 8px -4px rgba(0,0,0,0.2),0px 13px 19px 2px rgba(0,0,0,0.14),0px 5px 24px 4px rgba(0,0,0,0.12)',
    '0px 7px 9px -4px rgba(0,0,0,0.2),0px 14px 21px 2px rgba(0,0,0,0.14),0px 5px 26px 4px rgba(0,0,0,0.12)',
    '0px 8px 9px -5px rgba(0,0,0,0.2),0px 15px 22px 2px rgba(0,0,0,0.14),0px 6px 28px 5px rgba(0,0,0,0.12)',
    '0px 8px 10px -5px rgba(0,0,0,0.2),0px 16px 24px 2px rgba(0,0,0,0.14),0px 6px 30px 5px rgba(0,0,0,0.12)',
    '0px 8px 11px -5px rgba(0,0,0,0.2),0px 17px 26px 2px rgba(0,0,0,0.14),0px 6px 32px 5px rgba(0,0,0,0.12)',
    '0px 9px 11px -5px rgba(0,0,0,0.2),0px 18px 28px 2px rgba(0,0,0,0.14),0px 7px 34px 6px rgba(0,0,0,0.12)',
    '0px 9px 12px -6px rgba(0,0,0,0.2),0px 19px 29px 2px rgba(0,0,0,0.14),0px 7px 36px 6px rgba(0,0,0,0.12)',
    '0px 10px 13px -6px rgba(0,0,0,0.2),0px 20px 31px 3px rgba(0,0,0,0.14),0px 8px 38px 7px rgba(0,0,0,0.12)',
    '0px 10px 13px -6px rgba(0,0,0,0.2),0px 21px 33px 3px rgba(0,0,0,0.14),0px 8px 40px 7px rgba(0,0,0,0.12)',
    '0px 10px 14px -6px rgba(0,0,0,0.2),0px 22px 35px 3px rgba(0,0,0,0.14),0px 8px 42px 7px rgba(0,0,0,0.12)',
    '0px 11px 14px -7px rgba(0,0,0,0.2),0px 23px 36px 3px rgba(0,0,0,0.14),0px 9px 44px 8px rgba(0,0,0,0.12)',
    '0px 11px 15px -7px rgba(0,0,0,0.2),0px 24px 38px 3px rgba(0,0,0,0.14),0px 9px 46px 8px rgba(0,0,0,0.12)',
  ],
});

function JobRoleTab({ value, index, children }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

// Helper function to get score color
const getScoreColor = (theme, score) => {
  if (score >= 60) {
    // Calculate green intensity based on score (60-100%)
    const intensity = (score - 60) / 40; // 0 to 1 scale
    return theme.palette.mode === 'light'
      ? `rgb(${Math.round(46 - (intensity * 10))}, ${Math.round(125 + (intensity * 50))}, ${Math.round(50 + (intensity * 30))})`
      : `rgb(${Math.round(76 + (intensity * 50))}, ${Math.round(175 + (intensity * 50))}, ${Math.round(80 + (intensity * 50))})`;
  }
  return theme.palette.error.main;
};

function App() {
  const [mode, setMode] = useState('light');
  const theme = React.useMemo(() => createTheme(getDesignTokens(mode)), [mode]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [requirements, setRequirements] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('developer');
  const [openSettings, setOpenSettings] = useState(false);
  
  // Add state for weight sliders
  const [weights, setWeights] = useState({
    expertWeight: 3.0,
    advancedWeight: 2.0,
    basicWeight: 1.0,
    experienceWeight: 1.0,
    educationWeight: 1.0,
    languageWeight: 1.0
  });

  // Add state for requirement groups and their weights
  const [requirementGroups, setRequirementGroups] = useState({
    'Technische Fähigkeiten': {
      weight: 1.0,
      requirements: []
    },
    'Fachliche Expertise': {
      weight: 1.0,
      requirements: []
    },
    'Methodische Kompetenzen': {
      weight: 1.0,
      requirements: []
    },
    'Sprachkenntnisse': {
      weight: 1.0,
      requirements: []
    }
  });

  const handleWeightChange = (weight) => (event, newValue) => {
    setWeights(prev => ({
      ...prev,
      [weight]: newValue
    }));
  };

  // Function to update group weights
  const handleGroupWeightChange = (groupName) => (event, newValue) => {
    setRequirementGroups(prev => ({
      ...prev,
      [groupName]: {
        ...prev[groupName],
        weight: newValue
      }
    }));
  };

  // Function to add a requirement to a group
  const addRequirementToGroup = (requirement, groupName) => {
    setRequirementGroups(prev => ({
      ...prev,
      [groupName]: {
        ...prev[groupName],
        requirements: [...prev[groupName].requirements, requirement]
      }
    }));
  };

  // Function to remove a requirement from a group
  const removeRequirementFromGroup = (requirement, groupName) => {
    setRequirementGroups(prev => ({
      ...prev,
      [groupName]: {
        ...prev[groupName],
        requirements: prev[groupName].requirements.filter(req => req !== requirement)
      }
    }));
  };

  const handleOpenSettings = () => {
    setOpenSettings(true);
  };

  const handleCloseSettings = () => {
    setOpenSettings(false);
  };

  const toggleColorMode = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  // Modified handleRoleChange to set default requirements with groups
  const handleRoleChange = (event) => {
    const role = event.target.value;
    setSelectedRole(role);
    
    // Reset requirement groups
    const newRequirementGroups = {
      'Technische Fähigkeiten': {
        weight: 1.0,
        requirements: []
      },
      'Fachliche Expertise': {
        weight: 1.0,
        requirements: []
      },
      'Methodische Kompetenzen': {
        weight: 1.0,
        requirements: []
      },
      'Sprachkenntnisse': {
        weight: 1.0,
        requirements: []
      }
    };

    // Group requirements based on role
    const roleRequirements = jobRoleRequirements[role];
    roleRequirements.forEach(req => {
      if (req.includes('SAP') || req.includes('ABAP') || req.includes('Fiori')) {
        newRequirementGroups['Technische Fähigkeiten'].requirements.push(req);
      } else if (req.includes('Prozess') || req.includes('Energie')) {
        newRequirementGroups['Fachliche Expertise'].requirements.push(req);
      } else if (req.includes('Methodik') || req.includes('Management')) {
        newRequirementGroups['Methodische Kompetenzen'].requirements.push(req);
      } else if (req.includes('Deutsch') || req.includes('Englisch')) {
        newRequirementGroups['Sprachkenntnisse'].requirements.push(req);
      }
    });

    setRequirementGroups(newRequirementGroups);
    setRequirements(roleRequirements.join('\n'));
  };

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleRequirementsChange = (event) => {
    setRequirements(event.target.value);
  };

  // Modified handleSubmit to include group weights
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setResults(null);
    setLoading(true);

    if (!selectedFile) {
      setError("Bitte eine PDF-Datei auswählen.");
      setLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    // Prepare requirements string from requirement groups
    const allRequirements = Object.values(requirementGroups)
      .flatMap(group => group.requirements)
      .filter(req => req)
      .join('\n');

    // Add weights to the API call
    const queryParams = new URLSearchParams({
      requirements: allRequirements,
      role: selectedRole,
      requirementGroups: JSON.stringify(requirementGroups),
      expertWeight: weights.expertWeight,
      advancedWeight: weights.advancedWeight,
      basicWeight: weights.basicWeight,
      experienceWeight: weights.experienceWeight,
      educationWeight: weights.educationWeight,
      languageWeight: weights.languageWeight
    });

    try {
      const response = await fetch(`http://localhost:8000/analyze?${queryParams}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Analysis results:', data); // Add logging
      setResults(data);
    } catch (error) {
      console.error('Error during analysis:', error); // Add error logging
      setError("Fehler beim Analysieren des Lebenslaufs: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ 
        py: 6, 
        px: { xs: 2, sm: 3, md: 4 },
        '@media (min-width: 1200px)': {
          px: 6,
        },
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography 
            variant="h4" 
            component="h1"
            sx={{
              background: 'linear-gradient(45deg, #2e7d32, #7b1fa2)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            SAP CV-Analyse für Energiewirtschaft
          </Typography>
          <IconButton onClick={toggleColorMode} color="inherit" sx={{ ml: 2 }}>
            {mode === 'dark' ? <LightMode /> : <DarkMode />}
          </IconButton>
        </Box>

        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 4,
                height: '100%',
                background: (theme) => theme.palette.mode === 'light'
                  ? 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.95))'
                  : 'linear-gradient(135deg, rgba(26,28,30,0.9), rgba(26,28,30,0.95))',
                backdropFilter: 'blur(20px)',
                border: (theme) => `1px solid ${
                  theme.palette.mode === 'light' 
                    ? 'rgba(30, 132, 73, 0.1)'
                    : 'rgba(39, 174, 96, 0.1)'
                }`,
                borderRadius: 3,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  boxShadow: (theme) => `0 16px 48px ${
                    theme.palette.mode === 'light'
                      ? 'rgba(30, 132, 73, 0.12)'
                      : 'rgba(39, 174, 96, 0.12)'
                  }`,
                },
              }}
            >
              <Stack spacing={2}>
                <Typography variant="h6" gutterBottom>
                  Position auswählen
                </Typography>
                <Button
                  variant={selectedRole === 'developer' ? 'contained' : 'outlined'}
                  onClick={() => handleRoleChange({ target: { value: 'developer' }})}
                  fullWidth
                  size="large"
                >
                  SAP Entwickler
                </Button>
                <Button
                  variant={selectedRole === 'consultant' ? 'contained' : 'outlined'}
                  onClick={() => handleRoleChange({ target: { value: 'consultant' }})}
                  fullWidth
                  size="large"
                >
                  SAP Consultant
                </Button>
                <Button
                  variant={selectedRole === 'business_consultant' ? 'contained' : 'outlined'}
                  onClick={() => handleRoleChange({ target: { value: 'business_consultant' }})}
                  fullWidth
                  size="large"
                >
                  Business Consultant
                </Button>

                <Box sx={{ mt: 4 }}>
                  <input
                    accept="application/pdf"
                    style={{ display: 'none' }}
                    id="cv-file-upload"
                    type="file"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="cv-file-upload">
                    <Button
                      variant="contained"
                      component="span"
                      startIcon={<UploadFile />}
                      fullWidth
                      size="large"
                    >
                      PDF-Lebenslauf hochladen
                    </Button>
                  </label>
                  {selectedFile && (
                    <Typography variant="body2" sx={{ mt: 1, color: 'primary.main' }}>
                      Ausgewählte Datei: {selectedFile.name}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={8}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 4,
                height: '100%',
                background: (theme) => theme.palette.mode === 'light'
                  ? 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.95))'
                  : 'linear-gradient(135deg, rgba(26,28,30,0.9), rgba(26,28,30,0.95))',
                backdropFilter: 'blur(20px)',
                border: (theme) => `1px solid ${
                  theme.palette.mode === 'light' 
                    ? 'rgba(30, 132, 73, 0.1)'
                    : 'rgba(39, 174, 96, 0.1)'
                }`,
                borderRadius: 3,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  boxShadow: (theme) => `0 16px 48px ${
                    theme.palette.mode === 'light'
                      ? 'rgba(30, 132, 73, 0.12)'
                      : 'rgba(39, 174, 96, 0.12)'
                  }`,
                },
              }}
            >
              <Typography variant="h6" gutterBottom>
                Stellenanforderungen für {selectedRole === 'developer' ? 'SAP Entwickler' : selectedRole === 'consultant' ? 'SAP Consultant' : 'Business Consultant'}
              </Typography>

              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" gutterBottom>
                  Stellenanforderungen
                </Typography>
                <IconButton 
                  onClick={handleOpenSettings}
                  sx={{ 
                    color: 'primary.main',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1)
                    }
                  }}
                >
                  <SettingsIcon />
                </IconButton>
              </Box>

              <TextField
                multiline
                rows={10}
                value={requirements}
                onChange={handleRequirementsChange}
                fullWidth
                variant="outlined"
                placeholder="Fügen Sie hier die Stellenanforderungen ein..."
              />

              {error && (
                <Alert 
                  severity="error" 
                  sx={{ 
                    mt: 2,
                    borderRadius: 2,
                  }}
                >
                  {error}
                </Alert>
              )}

              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                size="large"
                sx={{
                  mt: 2,
                  py: 1.5,
                  width: '100%',
                }}
              >
                {loading ? <CircularProgress size={24} /> : 'Analyse starten'}
              </Button>
            </Paper>
          </Grid>
        </Grid>

        {/* Requirements Section with inline sliders */}
        <Grid container spacing={3}>
          <Grid item xs={12}>
          <Paper 
              elevation={3}
            sx={{ 
                p: 3,
                backgroundColor: 'background.paper',
                borderRadius: 2
              }}
            >
              <Typography variant="h6" gutterBottom>
                Stellenanforderungen nach Gruppen
              </Typography>
              
              {Object.entries(requirementGroups).map(([groupName, group]) => (
                <Box key={groupName} sx={{ mb: 3 }}>
                  <Box sx={{ mb: 1 }}>
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      mb: 1 
                    }}>
                      <Typography variant="subtitle1" color="primary" sx={{ flex: '1 1 auto', display: 'flex', alignItems: 'center' }}>
                        {groupName}
                        <Tooltip 
                          title="Diese Gruppe enthält spezifische Anforderungen für die Position. Passen Sie die Gewichtung an, um die Bedeutung dieser Gruppe in der Gesamtbewertung zu ändern."
                          arrow
                          placement="top"
                        >
                          <InfoIcon 
              sx={{
                              ml: 1, 
                              fontSize: '1rem', 
                              color: 'text.secondary',
                              cursor: 'help'
                            }} 
                          />
                        </Tooltip>
            </Typography>
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        width: '250px',
                        ml: 2 
                      }}>
                        <Typography 
                          variant="body2" 
                sx={{ 
                            mr: 2,
                            color: 'text.secondary',
                            fontSize: '0.875rem',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          Gewichtung:
                        </Typography>
                        <Box sx={{ 
                          flexGrow: 1,
                          mr: 1,
                          '& .MuiSlider-root': {
                            padding: '8px 0',
                            height: 4
                          },
                          '& .MuiSlider-thumb': {
                            width: 16,
                            height: 16
                          }
                        }}>
                          <Slider
                            value={group.weight}
                            onChange={handleGroupWeightChange(groupName)}
                            min={0}
                            max={1}
                            step={0.1}
                            size="small"
                            valueLabelDisplay="auto"
                            valueLabelFormat={(value) => `${(value * 100).toFixed(0)}%`}
                          />
                        </Box>
                        <Typography variant="body2" sx={{ 
                          minWidth: '45px',
                          textAlign: 'right',
                          fontSize: '0.875rem'
                        }}>
                          {(group.weight * 100).toFixed(0)}%
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ 
                    pl: 2, 
                    borderLeft: '2px solid', 
                    borderColor: 'primary.main',
                    ml: 1
                  }}>
                    {group.requirements.map((req, index) => (
                      <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
                        • {req}
                      </Typography>
                    ))}
                  </Box>
                </Box>
              ))}
            </Paper>
          </Grid>
        </Grid>

        {/* Keep the original settings dialog for other settings */}
        <Dialog
          open={openSettings}
          onClose={() => setOpenSettings(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            elevation: 8,
            sx: {
              borderRadius: 2
            }
          }}
        >
          <DialogTitle>
            <Typography variant="h5" component="div">
              Allgemeine Gewichtungen
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ p: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Skill-Level Gewichtungen
              </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                  <Typography gutterBottom>
                    Experten-Level: {weights.expertWeight.toFixed(1)}
                  </Typography>
                  <Slider
                    value={weights.expertWeight}
                    onChange={handleWeightChange('expertWeight')}
                    min={0}
                    max={5}
                    step={0.1}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>
                    Fortgeschritten-Level: {weights.advancedWeight.toFixed(1)}
                  </Typography>
                  <Slider
                    value={weights.advancedWeight}
                    onChange={handleWeightChange('advancedWeight')}
                    min={0}
                    max={5}
                    step={0.1}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>
                    Basis-Level: {weights.basicWeight.toFixed(1)}
                  </Typography>
                  <Slider
                    value={weights.basicWeight}
                    onChange={handleWeightChange('basicWeight')}
                    min={0}
                    max={5}
                    step={0.1}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Grid>
              </Grid>

              <Typography variant="subtitle1" gutterBottom sx={{ mt: 3 }}>
                Zusätzliche Gewichtungen
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>
                    Berufserfahrung: {weights.experienceWeight.toFixed(1)}
                  </Typography>
                  <Slider
                    value={weights.experienceWeight}
                    onChange={handleWeightChange('experienceWeight')}
                    min={0}
                    max={5}
                    step={0.1}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>
                    Ausbildung: {weights.educationWeight.toFixed(1)}
                  </Typography>
                  <Slider
                    value={weights.educationWeight}
                    onChange={handleWeightChange('educationWeight')}
                    min={0}
                    max={5}
                    step={0.1}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography gutterBottom>
                    Sprachkenntnisse: {weights.languageWeight.toFixed(1)}
                  </Typography>
                  <Slider
                    value={weights.languageWeight}
                    onChange={handleWeightChange('languageWeight')}
                    min={0}
                    max={5}
                    step={0.1}
                    marks
                    valueLabelDisplay="auto"
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenSettings(false)} color="primary">
              Schließen
            </Button>
          </DialogActions>
        </Dialog>

        {/* Results display section */}
        {results && (
          <Paper elevation={3} sx={{ mt: 4, p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Analyseergebnisse
            </Typography>
            
            <Box sx={{ 
              mb: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 3
            }}>
              <Box sx={{ 
                            position: 'relative', 
                            display: 'inline-flex', 
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                          <CircularProgress
                            variant="determinate"
                  value={Math.min(100, Math.round(results.overall_score))}
                  size={120}
                            thickness={4}
                            sx={{
                    color: (theme) => getScoreColor(theme, results.overall_score)
                  }}
                />
                <Box sx={{
                              top: 0,
                              left: 0,
                              bottom: 0,
                              right: 0,
                              position: 'absolute',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                }}>
                            <Typography 
                    variant="h4"
                              component="div" 
                              sx={{ 
                                fontWeight: 'bold',
                      fontSize: '2rem',
                      color: (theme) => getScoreColor(theme, results.overall_score)
                              }}
                            >
                    {Math.round(results.overall_score)}%
                            </Typography>
                          </Box>
                        </Box>
                        <Box>
                <Typography variant="h5" gutterBottom>
                            Gesamtbewertung
                          </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  Erfahrungsstufe: {results.seniority_level}
                          </Typography>
                        </Box>
                      </Box>

            {/* Language Skills Section */}
            {requirementGroups["Sprachkenntnisse"] && requirementGroups["Sprachkenntnisse"].requirements.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom sx={{ color: 'primary.main', fontWeight: 'medium' }}>
                  Sprachkenntnisse:
                </Typography>
                <Paper 
                  elevation={1} 
                    sx={{ 
                    p: 2,
                    backgroundColor: (theme) => 
                      theme.palette.mode === 'dark' 
                        ? 'rgba(255, 255, 255, 0.05)'
                        : 'rgba(0, 0, 0, 0.02)',
                  }}
                >
                  {requirementGroups["Sprachkenntnisse"].requirements.map((req, index) => {
                    const matchingResult = results.requirement_matches?.find(
                      match => match.requirement === req
                    );
                    return (
                      <Typography 
                        key={index} 
                        variant="body2" 
                        sx={{ 
                          mb: 1,
                          color: (theme) => {
                            if (!matchingResult) return 'text.primary';
                            return getScoreColor(theme, matchingResult.match_percentage);
                          }
                        }}
                      >
                        • {req}
                        {matchingResult && (
                          <span style={{ marginLeft: '8px' }}>
                            {matchingResult.original_percentage && (
                              <span style={{ 
                                color: 'text.secondary',
                                textDecoration: 'line-through',
                                marginRight: '8px'
                              }}>
                                {Math.round(matchingResult.original_percentage)}%
                              </span>
                            )}
                            <span style={{ fontWeight: 'bold' }}>
                              {Math.round(matchingResult.match_percentage)}%
                            </span>
                          </span>
                        )}
                      </Typography>
                    );
                  })}
                </Paper>
                    </Box>
                  )}

                {results.requirement_matches && results.requirement_matches.length > 0 && (
                  <>
                <Typography variant="subtitle1" gutterBottom sx={{ mt: 3 }}>
                  Anforderungsabgleich:
                    </Typography>
                    <List>
                  {results.requirement_matches
                    .filter(match => !requirementGroups["Sprachkenntnisse"]?.requirements.includes(match.requirement))
                    .map((match, index) => (
                    <ListItem key={index} sx={{ flexDirection: 'column', alignItems: 'stretch', py: 1 }}>
                          <Paper 
                            elevation={1} 
                            sx={{ 
                              p: 2, 
                          backgroundColor: (theme) => 
                                theme.palette.mode === 'dark' 
                              ? 'rgba(255, 255, 255, 0.05)'
                              : 'rgba(0, 0, 0, 0.02)',
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="subtitle2">
                            {match.requirement}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            {match.original_percentage && (
                              <Typography
                                variant="body2"
                                sx={{
                                  color: 'text.secondary',
                                  fontSize: '0.875rem',
                                  textDecoration: 'line-through'
                                }}
                              >
                                {Math.round(match.original_percentage)}%
                              </Typography>
                            )}
                            <Typography 
                              variant="subtitle2" 
                              sx={{ 
                                color: (theme) => getScoreColor(theme, match.match_percentage)
                              }}
                            >
                              {Math.round(match.match_percentage)}%
                            </Typography>
                          </Box>
                        </Box>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: 'text.secondary',
                        whiteSpace: 'pre-line'
                          }}
                        >
                          {match.explanation}
                        </Typography>
                      </Paper>
                    </ListItem>
                  ))}
                </List>
                  </>
                )}

            {results.key_strengths && results.key_strengths.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Stärken:
                    </Typography>
                <List>
                  {results.key_strengths.map((strength, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText primary={strength} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {results.improvement_areas && results.improvement_areas.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Entwicklungspotenziale:
                      </Typography>
                <List>
                  {results.improvement_areas.map((area, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <TrendingUp color="info" />
                      </ListItemIcon>
                      <ListItemText primary={area} />
                    </ListItem>
                  ))}
                </List>
                  </Box>
            )}
          </Paper>
        )}
      </Container>
    </ThemeProvider>
  );
}

export default App; 