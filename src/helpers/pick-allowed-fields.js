const pickAllowedFields = ({ allowedFields, data }) =>
  allowedFields.reduce((acc, field) => {
    if (data?.[field] !== undefined) acc[field] = data[field];
    return acc;
  }, {});

export default pickAllowedFields;
