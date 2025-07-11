import { useState, useCallback } from 'react';

export const useForm = (initialValues = {}, validationSchema = null) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = useCallback((eOrName, valueArg) => {
        let name, value;
        if (typeof eOrName === 'object' && eOrName.target) {
            // event
            name = eOrName.target.name;
            value = eOrName.target.type === 'checkbox' ? eOrName.target.checked : eOrName.target.value;
        } else {
            name = eOrName;
            value = valueArg;
        }
        setValues(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    }, [errors]);

    const handleBlur = useCallback((name) => {
        setTouched(prev => ({ ...prev, [name]: true }));
        if (validationSchema && validationSchema[name]) {
            const fieldError = validationSchema[name](values[name], values);
            setErrors(prev => ({ ...prev, [name]: fieldError }));
        }
    }, [validationSchema, values]);

    const validateForm = useCallback(() => {
        if (!validationSchema) return true;
        const newErrors = {};
        let isValid = true;
        Object.keys(validationSchema).forEach(field => {
            const fieldError = validationSchema[field](values[field], values);
            if (fieldError) {
                newErrors[field] = fieldError;
                isValid = false;
            }
        });
        setErrors(newErrors);
        return isValid;
    }, [validationSchema, values]);

    const handleSubmit = useCallback(async (onSubmit) => {
        setIsSubmitting(true);
        try {
            if (validateForm()) {
                await onSubmit(values);
            }
        } catch (error) {
            // error handling
        } finally {
            setIsSubmitting(false);
        }
    }, [validateForm, values]);

    const resetForm = useCallback(() => {
        setValues(initialValues);
        setErrors({});
        setTouched({});
        setIsSubmitting(false);
    }, [initialValues]);

    const setFieldValue = useCallback((name, value) => {
        setValues(prev => ({ ...prev, [name]: value }));
    }, []);

    const setFieldError = useCallback((name, error) => {
        setErrors(prev => ({ ...prev, [name]: error }));
    }, []);

    const getFieldProps = useCallback((name) => ({
        value: values[name] || '',
        onChange: (e) => handleChange(name, e.target.value),
        onBlur: () => handleBlur(name),
        error: errors[name],
        touched: touched[name]
    }), [values, errors, touched, handleChange, handleBlur]);

    return {
        values,
        errors,
        touched,
        isSubmitting,
        handleChange,
        handleBlur,
        handleSubmit,
        resetForm,
        setFieldValue,
        setFieldError,
        getFieldProps,
        validateForm,
        setValues
    };
};