// Measurements in centimeters: [size, waist, hips]
const SIZES = [
  [36, 66, 92],
  [38, 70, 96],
  [40, 74, 100],
  [42, 78, 104],
  [44, 82, 108],
];

function SizeGuide() {
  return (
    <table>
      <thead>
        <tr>
          <th>Talle</th>
          <th>Cintura</th>
          <th>Cadera</th>
        </tr>
      </thead>
      <tbody>
        {SIZES.map(([size, waist, hips]) => (
          <tr key={size}>
            <td>{size}</td>
            <td>{waist} cm</td>
            <td>{hips} cm</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default SizeGuide;
