import { useState, useEffect } from 'react';
import { Autocomplete, TextField, Chip, createFilterOptions } from '@mui/material';
import { getTags, createTag } from '../services/api';

const filter = createFilterOptions();

const TagAutocomplete = ({ value, onChange, error }) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await getTags();
        if (response.data?.data) {
          setOptions(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching tags:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTags();
  }, []);

  const handleCreateTag = async (newTagName) => {
    try {
      const response = await createTag({ name: newTagName });
      if (response.data?.data) {
        const newTag = response.data.data;
        setOptions((prev) => [...prev, newTag]);
        return newTag;
      }
    } catch (err) {
      console.error('Error creating new tag:', err);
      return null;
    }
  };

  return (
    <Autocomplete
      multiple
      value={value || []}
      onChange={async (event, newValue) => {
        const updatedTags = [];
        
        for (const item of newValue) {
          // If it's a new tag (has inputValue property)
          if (item.inputValue) {
            const newTag = await handleCreateTag(item.inputValue);
            if (newTag) {
              updatedTags.push(newTag);
            }
          } else {
            updatedTags.push(item);
          }
        }
        
        onChange(updatedTags);
      }}
      inputValue={inputValue}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue);
      }}
      filterOptions={(options, params) => {
        const filtered = filter(options, params);

        const { inputValue } = params;
        // Suggest creating a new value
        const isExisting = options.some((option) => inputValue === option.name);
        if (inputValue !== '' && !isExisting) {
          filtered.push({
            inputValue,
            name: `Create "${inputValue}"`,
            _id: `new-${inputValue}`,
          });
        }

        return filtered;
      }}
      options={options}
      loading={loading}
      getOptionLabel={(option) => {
        // Value selected with enter, right from the input
        if (typeof option === 'string') {
          return option;
        }
        // Add "xxx" option created dynamically
        if (option.inputValue) {
          return option.inputValue;
        }
        // Regular option
        return option.name;
      }}
      isOptionEqualToValue={(option, value) => option._id === value._id}
      renderTags={(value, getTagProps) =>
        value.map((option, index) => (
          <Chip
            label={option.name}
            {...getTagProps({ index })}
            key={option._id}
          />
        ))
      }
      selectOnFocus
      clearOnBlur
      handleHomeEndKeys
      freeSolo
      renderInput={(params) => (
        <TextField
          {...params}
          label="Tags"
          placeholder="Type to search or create new tags"
          error={Boolean(error)}
          helperText={error}
        />
      )}
    />
  );
};

export default TagAutocomplete; 