import { useState, useEffect } from 'react';

export type Gender = 'male' | 'female';

export function useGender() {
  const [gender, setGender] = useState<Gender>('male');

  useEffect(() => {
    // Load gender preference from localStorage
    const savedGender = localStorage.getItem('user_gender') as Gender;
    if (savedGender && (savedGender === 'male' || savedGender === 'female')) {
      setGender(savedGender);
    }
  }, []);

  const updateGender = (newGender: Gender) => {
    setGender(newGender);
    localStorage.setItem('user_gender', newGender);
  };

  return { gender, updateGender };
}

// Helper function to get gender-specific text
export function getGenderedText(maleText: string, femaleText: string, gender: Gender): string {
  return gender === 'male' ? maleText : femaleText;
}

// Helper function to parse text with "\" notation and return appropriate form
export function parseGenderedText(text: string, gender: Gender): string {
  // Handle format like "זקוק\ה" - masculine\feminine
  const genderMatch = text.match(/([^\\]+)\\([^\\s]+)/g);
  
  if (genderMatch) {
    let result = text;
    genderMatch.forEach(match => {
      const [masculine, feminine] = match.split('\\');
      const replacement = gender === 'male' ? masculine : feminine;
      result = result.replace(match, replacement);
    });
    return result;
  }
  
  return text;
}