import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../utils/theme';

export const TipJarLogo = ({ width = 48, height = 46 }) => (
  <Svg width={width} height={height} viewBox="0 0 72 68" fill="none">
    <Path d="M0 -3.05176e-05H29.108V16.3528H16.3528C7.32142 16.3528 0 9.03139 0 -3.05176e-05V-3.05176e-05Z" fill={colors.accentGreen}/>
    <Path d="M29.1094 67.0466V2.28882e-05V2.28882e-05C38.1408 2.28882e-05 45.4622 7.32144 45.4622 16.3529V50.6938C45.4622 59.7252 38.1408 67.0466 29.1094 67.0466V67.0466Z" fill={colors.accentGreen}/>
    <Path d="M42.8438 6.10352e-05H71.2977L57.2342 16.3529L42.8438 6.10352e-05Z" fill={colors.seekerPurple}/>
    <Path d="M49.0547 67.0466V18.6423H65.4075V50.6938C65.4075 59.7252 58.0861 67.0466 49.0547 67.0466V67.0466Z" fill={colors.accentGreen}/>
  </Svg>
);
