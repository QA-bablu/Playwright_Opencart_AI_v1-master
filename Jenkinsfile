
pipeline {
    agent any

    stages {
        stage('Checkout Verification') {
            steps {
                echo 'Successfully connected to GitHub!'
                sh 'git --version'
            }
        }

        stage('Pipeline Verification') {
            steps {
                echo 'Jenkins pipeline is working successfully!'
            }
        }
    }

    post {
        success {
            echo 'Build completed successfully!'
        }

        failure {
            echo 'Build failed. Please check the console output.'
        }
    }
}
